const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

const state = {
    settings: null,
    active: false,
    stream: null,
    videoElement: document.getElementById('screen-video'),
    canvas: document.createElement('canvas'),
    ctx: null, // To hold the canvas context
    interval: null,
};

const ui = {
    toggleBtn: document.getElementById('mirror-toggle-btn'),
    statusText: document.getElementById('status-text'),
    preview: document.getElementById('mirror-preview'),
};

// --- API HELPERS (Copied from popup.js) ---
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
    const user = (body && body.devicetype) ? '' : username || '';
    const url = `http://${bridgeIp}/api/${user ? user + '/' : ''}${endpoint}`;
    try {
        const options = { method };
        if (body) options.body = JSON.stringify(body);
        const response = await fetch(url, options);
        if (!response.ok) {
           throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API request failed for ${endpoint}:`, error);
        return [{error: {description: 'Network error or permission issue'}}];
    }
}

async function sendCommand(target, body) {
    if (!target || !state.settings) return;
    const { type, id } = target;
    let endpoint = '';
    if (type === 'light') endpoint = `lights/${id}/state`;
    else if (type === 'group') endpoint = `groups/${id}/action`;
    else return;
    await apiRequest('PUT', endpoint, body);
}

// --- MIRRORING LOGIC ---
function captureScreenAndSendColor() {
    // This function now runs more efficiently
    if (!state.active || !state.ctx) return;
    const video = state.videoElement;
    
    // We draw the video onto the canvas to sample the color
    state.ctx.drawImage(video, 0, 0, 1, 1);
    
    // Then get the pixel data from that one pixel
    const [r, g, b] = state.ctx.getImageData(0, 0, 1, 1).data;
    
    // Update the color preview in the UI
    ui.preview.style.backgroundColor = `rgb(${r},${g},${b})`;

    // Calculate transition time based on the update rate from settings
    const transition = Math.round(state.settings.updateRate / 100);
    
    // Send the command to the Hue bridge
    sendCommand(state.settings.target, { on: true, xy: rgbToXy(r, g, b), transitiontime: transition });
}

async function toggleMirroring() {
    if (state.active) {
        // Stop mirroring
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
    } else {
        // Start mirroring
        try {
            // Get screen sharing permission from the user
            state.stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            
            // Add a listener for when the user stops sharing
            state.stream.getVideoTracks()[0].onended = () => {
                if (state.active) toggleMirroring();
            };

            // Set the video element's source to the screen stream and play it
            state.videoElement.srcObject = state.stream;
            state.videoElement.play();
            
            // Update state and UI
            state.active = true;
            ui.toggleBtn.textContent = 'Stop Mirroring';
            ui.toggleBtn.classList.remove('btn-primary');
            ui.toggleBtn.classList.add('btn-negative');
            ui.statusText.textContent = 'Mirroring is active. Do not close this tab.';

            // Start the interval to capture colors
            state.interval = setInterval(captureScreenAndSendColor, state.settings.updateRate);
        } catch (err) {
            console.error("Error starting screen capture:", err);
            ui.statusText.textContent = `Error: ${err.message}. Please refresh and try again.`;
            ui.toggleBtn.disabled = true;
        }
    }
}

// --- INITIALIZATION ---
async function init() {
    const data = await browserAPI.storage.local.get(['mirroringSettings', 'hueTheme']);
    
    if (!data.mirroringSettings) {
        ui.statusText.textContent = "Error: No mirroring settings found. Please start mirroring from the extension popup again.";
        ui.toggleBtn.disabled = true;
        return;
    }
    state.settings = data.mirroringSettings;

    // --- OPTIMIZATION ---
    // Get the canvas context once here and add the performance hint.
    state.canvas.width = 1;
    state.canvas.height = 1;
    state.ctx = state.canvas.getContext('2d', { willReadFrequently: true });
    // --------------------

    const savedTheme = data.hueTheme || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    ui.toggleBtn.onclick = toggleMirroring;
}

init();

