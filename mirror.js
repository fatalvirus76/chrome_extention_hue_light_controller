const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

const state = {
    settings: null,
    active: false,
    stream: null,
    videoElement: document.getElementById('screen-video'),
    canvas: document.createElement('canvas'),
    interval: null,
    lastZoneColors: {},
    smoothedZoneColors: {},
};

const ui = {
    toggleBtn: document.getElementById('mirror-toggle-btn'),
    statusText: document.getElementById('status-text'),
    preview: document.getElementById('mirror-preview'),
    stats: document.getElementById('mirror-stats'),
    zones: document.getElementById('mirror-zones'),
};

function rgbToXy(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const r_ = (r > 0.04045) ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
    const g_ = (g > 0.04045) ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
    const b_ = (b > 0.04045) ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
    const X = r_ * 0.649926 + g_ * 0.103455 + b_ * 0.197109;
    const Y = r_ * 0.234327 + g_ * 0.743075 + b_ * 0.022598;
    const Z = r_ * 0.000000 + g_ * 0.053077 + b_ * 1.035763;
    const total = X + Y + Z;
    return total === 0 ? [0.3127, 0.3290] : [+(X / total).toFixed(4), +(Y / total).toFixed(4)];
}

async function apiRequest(method, endpoint, body = null) {
    if (!state.settings) return null;
    const { bridgeIp, username } = state.settings;
    if (!bridgeIp) return null;
    const user = body?.devicetype ? '' : (username || '');
    const url = `http://${bridgeIp}/api/${user ? user + '/' : ''}${endpoint}`;
    try {
        const options = { method };
        if (body) {
            options.headers = { 'Content-Type': 'application/json' };
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error(`API request failed for ${endpoint}:`, error);
        return [{ error: { description: 'Network error or permission issue' } }];
    }
}

async function sendCommand(target, body) {
    if (!target || !state.settings) return;
    const endpoint = target.type === 'light'
        ? `lights/${target.id}/state`
        : target.type === 'group'
            ? `groups/${target.id}/action`
            : '';
    if (!endpoint) return;
    await apiRequest('PUT', endpoint, body);
}

function getZoneDefinitions(mode = 'single') {
    if (mode === 'dual') {
        return [
            { key: 'left', label: 'Left', x: 0, y: 0, w: 0.5, h: 1 },
            { key: 'right', label: 'Right', x: 0.5, y: 0, w: 0.5, h: 1 },
        ];
    }
    if (mode === 'quad') {
        return [
            { key: 'topLeft', label: 'Top Left', x: 0, y: 0, w: 0.5, h: 0.5 },
            { key: 'topRight', label: 'Top Right', x: 0.5, y: 0, w: 0.5, h: 0.5 },
            { key: 'bottomLeft', label: 'Bottom Left', x: 0, y: 0.5, w: 0.5, h: 0.5 },
            { key: 'bottomRight', label: 'Bottom Right', x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
        ];
    }
    return [{ key: 'full', label: 'Full Screen', x: 0, y: 0, w: 1, h: 1 }];
}

function sampleZoneColor(ctx, canvas, zone) {
    const x = Math.floor(zone.x * canvas.width);
    const y = Math.floor(zone.y * canvas.height);
    const w = Math.max(1, Math.floor(zone.w * canvas.width));
    const h = Math.max(1, Math.floor(zone.h * canvas.height));
    const data = ctx.getImageData(x, y, w, h).data;
    let r = 0, g = 0, b = 0;
    const pxCount = Math.max(1, w * h);
    for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
    }
    return {
        r: Math.round(r / pxCount),
        g: Math.round(g / pxCount),
        b: Math.round(b / pxCount),
    };
}

function colorDelta(a, b) {
    return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function smoothColor(previous, current, smoothing = 0) {
    if (!previous) return current;
    const keep = clamp(smoothing, 0, 90) / 100;
    const blend = 1 - keep;
    return {
        r: Math.round(previous.r * keep + current.r * blend),
        g: Math.round(previous.g * keep + current.g * blend),
        b: Math.round(previous.b * keep + current.b * blend),
    };
}

function rgbToHsl(color) {
    let { r, g, b } = color;
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            default: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return { h, s, l };
}

function hslToRgb({ h, s, l }) {
    let r, g, b;
    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255),
    };
}

function applySaturation(color, saturation = 100) {
    const hsl = rgbToHsl(color);
    hsl.s = clamp(hsl.s * (saturation / 100), 0, 1);
    return hslToRgb(hsl);
}

function getBrightnessFromColor(color, intensity = 100) {
    const luminance = (0.2126 * color.r) + (0.7152 * color.g) + (0.0722 * color.b);
    const scaled = Math.round((luminance / 255) * 254 * (intensity / 100));
    return clamp(scaled, 1, 254);
}

function renderStats() {
    if (!ui.stats || !state.settings) return;
    ui.stats.innerHTML = [
        `${(state.settings.mode || 'single').toUpperCase()} MODE`,
        `${state.settings.updateRate || 500}ms`,
        `${state.settings.intensity || 100}% intensity`,
        `${state.settings.smoothing || 45}% smoothing`,
        `${state.settings.saturation || 100}% saturation`,
    ].map(text => `<span class="mirror-stat">${text}</span>`).join('');
}

function renderZoneCards() {
    if (!ui.zones || !state.settings) return;
    const zones = getZoneDefinitions(state.settings.mode || 'single');
    ui.zones.className = `mirror-zones mirror-zones--${state.settings.mode || 'single'}`;
    ui.zones.innerHTML = zones.map(zone => {
        const mappedZone = state.settings.zones?.find(item => item.key === zone.key);
        return `
            <div class="mirror-zone" id="mirror-zone-${zone.key}">
                <div class="mirror-zone__title">${zone.label}</div>
                <div class="mirror-zone__target">${mappedZone?.targetLabel || `${mappedZone?.target?.type || 'group'} ${mappedZone?.target?.id || '0'}`}</div>
                <div class="mirror-zone__color" id="mirror-zone-color-${zone.key}">rgb(0,0,0)</div>
            </div>`;
    }).join('');
}

function updateZoneCard(zoneKey, color) {
    const zoneEl = document.getElementById(`mirror-zone-${zoneKey}`);
    const zoneLabel = document.getElementById(`mirror-zone-color-${zoneKey}`);
    if (zoneEl) zoneEl.style.background = `linear-gradient(180deg, rgba(${color.r}, ${color.g}, ${color.b}, 0.4), var(--bg-soft))`;
    if (zoneLabel) zoneLabel.textContent = `rgb(${color.r}, ${color.g}, ${color.b})`;
}

async function captureScreenAndSendColor() {
    if (!state.active || !state.settings) return;
    const video = state.videoElement;
    if (!video.videoWidth || !video.videoHeight) return;

    const canvas = state.canvas;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const width = 64;
    const height = 36;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(video, 0, 0, width, height);

    const zoneDefinitions = getZoneDefinitions(state.settings.mode || 'single');
    let previewColor = null;

    for (const zoneDef of zoneDefinitions) {
        const mappedZone = state.settings.zones?.find(zone => zone.key === zoneDef.key);
        if (!mappedZone?.target) continue;

        const sampled = sampleZoneColor(ctx, canvas, zoneDef);
        const saturated = applySaturation(sampled, state.settings.saturation || 100);
        const smoothed = smoothColor(state.smoothedZoneColors[zoneDef.key], saturated, state.settings.smoothing || 0);
        state.smoothedZoneColors[zoneDef.key] = smoothed;
        updateZoneCard(zoneDef.key, smoothed);

        if (!previewColor) previewColor = smoothed;

        const lastColor = state.lastZoneColors[zoneDef.key] || { r: -999, g: -999, b: -999 };
        if (colorDelta(smoothed, lastColor) < 14) continue;
        state.lastZoneColors[zoneDef.key] = smoothed;

        const transitiontime = Math.max(1, Math.round((state.settings.updateRate || 500) / 100));
        await sendCommand(mappedZone.target, {
            on: true,
            bri: getBrightnessFromColor(smoothed, state.settings.intensity || 100),
            xy: rgbToXy(smoothed.r, smoothed.g, smoothed.b),
            transitiontime,
        });
    }

    if (previewColor) ui.preview.style.backgroundColor = `rgb(${previewColor.r},${previewColor.g},${previewColor.b})`;
}

async function toggleMirroring() {
    if (state.active) {
        state.active = false;
        if (state.interval) clearInterval(state.interval);
        if (state.stream) {
            state.stream.getTracks().forEach(track => track.stop());
            state.stream = null;
        }
        ui.toggleBtn.textContent = 'Start Mirroring';
        ui.toggleBtn.classList.remove('btn-negative');
        ui.toggleBtn.classList.add('btn-primary');
        ui.statusText.textContent = 'Mirroring stopped. You can close this tab.';
        return;
    }

    try {
        state.stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        state.stream.getVideoTracks()[0].onended = () => {
            if (state.active) toggleMirroring();
        };

        state.videoElement.srcObject = state.stream;
        await state.videoElement.play();

        state.active = true;
        state.lastZoneColors = {};
        state.smoothedZoneColors = {};
        ui.toggleBtn.textContent = 'Stop Mirroring';
        ui.toggleBtn.classList.remove('btn-primary');
        ui.toggleBtn.classList.add('btn-negative');
        ui.statusText.textContent = 'Mirroring is active. Do not close this tab.';

        const updateRate = state.settings.updateRate || 500;
        state.interval = setInterval(captureScreenAndSendColor, updateRate);
    } catch (error) {
        console.error('Error starting screen capture:', error);
        ui.statusText.textContent = `Error: ${error.message}. Please refresh and try again.`;
        ui.toggleBtn.disabled = true;
    }
}

async function init() {
    const data = await browserAPI.storage.local.get(['mirroringSettings', 'hueTheme']);
    if (!data.mirroringSettings) {
        ui.statusText.textContent = 'Error: No mirroring settings found. Please start mirroring from the extension popup again.';
        ui.toggleBtn.disabled = true;
        return;
    }

    state.settings = {
        mode: 'single',
        updateRate: 500,
        intensity: 100,
        smoothing: 45,
        saturation: 100,
        zones: [{ key: 'full', target: { type: 'group', id: '0' }, targetLabel: 'All Lights' }],
        ...data.mirroringSettings,
    };

    document.documentElement.setAttribute('data-theme', data.hueTheme || 'dark');
    renderStats();
    renderZoneCards();
    ui.toggleBtn.onclick = toggleMirroring;
}

init();
