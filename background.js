/**
 * Hue Controller background service worker (Manifest V3)
 * - Keyboard shortcuts
 * - Schedule/automation runner
 * - Device health monitoring + notifications
 */
const SCHEDULE_ALARM = 'hue-schedule-tick';
const HEALTH_ALARM = 'hue-health-check';
const LOW_BATTERY_THRESHOLD = 20;
const STALE_SENSOR_HOURS = 24;

async function getStoredData(keys) {
  return chrome.storage.local.get(keys);
}

async function getBridges() {
  const data = await getStoredData(['hueBridges']);
  return data.hueBridges || {};
}

async function getActiveBridge() {
  const data = await getStoredData(['hueCurrentBridgeIp', 'hueDefaultBridgeIp', 'hueBridges']);
  const bridges = data.hueBridges || {};
  const fallbackIp = data.hueDefaultBridgeIp && bridges[data.hueDefaultBridgeIp]
    ? data.hueDefaultBridgeIp
    : Object.keys(bridges)[0];
  const ip = data.hueCurrentBridgeIp && bridges[data.hueCurrentBridgeIp]
    ? data.hueCurrentBridgeIp
    : fallbackIp;
  if (!ip) return null;
  const username = bridges[ip]?.username;
  if (!username) return null;
  return { ip, username, name: bridges[ip]?.name || ip };
}

async function apiRequest(bridge, method, endpoint, body = null) {
  if (!bridge?.ip) return null;
  const user = body?.devicetype ? '' : (bridge.username || '');
  const url = `http://${bridge.ip}/api/${user ? user + '/' : ''}${endpoint}`;
  try {
    const options = { method };
    if (body) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (method.toUpperCase() === 'DELETE') return response.status === 200 ? [{ success: true }] : [{ error: { description: 'Delete failed' } }];
    return await response.json();
  } catch (error) {
    console.error(`Hue API error on ${bridge.ip}/${endpoint}:`, error);
    return [{ error: { description: error.message || 'Network error' } }];
  }
}

async function sendCommandToBridge(bridge, target, body) {
  if (!bridge || !target) return null;
  const endpoint = target.type === 'light'
    ? `lights/${target.id}/state`
    : target.type === 'group'
      ? `groups/${target.id}/action`
      : '';
  if (!endpoint) return null;
  return apiRequest(bridge, 'PUT', endpoint, body);
}

async function hueAll(on) {
  const bridge = await getActiveBridge();
  if (!bridge) return;
  await sendCommandToBridge(bridge, { type: 'group', id: '0' }, { on });
}

function getCurrentMinuteKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}-${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function shouldRunSchedule(schedule, now = new Date()) {
  if (!schedule?.enabled || !schedule.time) return false;
  const day = now.getDay();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return Array.isArray(schedule.days) && schedule.days.includes(day) && schedule.time === hhmm;
}

async function executeSchedule(schedule) {
  const bridgeMap = await getBridges();
  const bridgeEntries = Object.entries(bridgeMap).map(([ip, value]) => ({ ip, ...value }));
  const targetBridges = schedule.bridgeScope === 'all'
    ? bridgeEntries
    : bridgeEntries.filter(bridge => bridge.ip === schedule.bridgeIp) || [];

  for (const bridge of targetBridges) {
    if (schedule.action === 'scene') {
      if (!schedule.sceneId) continue;
      const groupId = schedule.sceneGroupId || (schedule.target?.type === 'group' ? schedule.target.id : '0');
      await apiRequest(bridge, 'PUT', `groups/${groupId}/action`, { scene: schedule.sceneId });
      continue;
    }
    await sendCommandToBridge(bridge, schedule.target || { type: 'group', id: '0' }, { on: schedule.action === 'on' });
  }
}

async function processSchedules() {
  const data = await getStoredData(['hueSchedules', 'hueScheduleRunMap']);
  const schedules = data.hueSchedules || [];
  const runMap = data.hueScheduleRunMap || {};
  const now = new Date();
  const minuteKey = getCurrentMinuteKey(now);

  for (const schedule of schedules) {
    const runKey = `${schedule.id}:${minuteKey}`;
    if (!runMap[runKey] && shouldRunSchedule(schedule, now)) {
      await executeSchedule(schedule);
      runMap[runKey] = Date.now();
    }
  }

  const expiry = Date.now() - (7 * 24 * 60 * 60 * 1000);
  Object.keys(runMap).forEach(key => {
    if (runMap[key] < expiry) delete runMap[key];
  });

  await chrome.storage.local.set({ hueScheduleRunMap: runMap });
}

function parseHueDate(value) {
  if (!value || value === 'none') return null;
  const date = new Date(`${value}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function buildHealthReportForBridge(bridge, data) {
  const lights = Object.entries(data.lights || {});
  const sensors = Object.entries(data.sensors || {});
  const unreachableLights = lights
    .filter(([, light]) => light.state?.reachable === false)
    .map(([id, light]) => ({ id, name: light.name }));
  const lowBatterySensors = sensors
    .filter(([, sensor]) => typeof sensor.config?.battery === 'number' && sensor.config.battery <= LOW_BATTERY_THRESHOLD)
    .map(([id, sensor]) => ({ id, name: sensor.name, battery: sensor.config.battery }));
  const staleSensors = sensors
    .filter(([, sensor]) => {
      const updated = parseHueDate(sensor.state?.lastupdated);
      return updated && ((Date.now() - updated.getTime()) / 36e5) >= STALE_SENSOR_HOURS;
    })
    .map(([id, sensor]) => ({ id, name: sensor.name, lastupdated: sensor.state?.lastupdated || 'none' }));

  return {
    ip: bridge.ip,
    name: bridge.name || data.config?.name || bridge.ip,
    status: 'online',
    summary: {
      unreachableCount: unreachableLights.length,
      lowBatteryCount: lowBatterySensors.length,
      staleSensorCount: staleSensors.length,
      lightCount: lights.length,
    },
    unreachableLights,
    lowBatterySensors,
    staleSensors,
  };
}

function buildOfflineHealthReport(bridge) {
  return {
    ip: bridge.ip,
    name: bridge.name || bridge.ip,
    status: 'offline',
    summary: {
      unreachableCount: 0,
      lowBatteryCount: 0,
      staleSensorCount: 0,
      lightCount: 0,
    },
    unreachableLights: [],
    lowBatterySensors: [],
    staleSensors: [],
  };
}

function extractIssueKeys(report) {
  const keys = new Set();
  for (const [ip, bridge] of Object.entries(report.bridges || {})) {
    if (bridge.status === 'offline') keys.add(`bridge-offline:${ip}`);
    (bridge.unreachableLights || []).forEach(light => keys.add(`light-offline:${ip}:${light.id}`));
    (bridge.lowBatterySensors || []).forEach(sensor => keys.add(`battery:${ip}:${sensor.id}`));
  }
  return keys;
}

async function notifyNewIssues(report) {
  const data = await getStoredData(['hueHealthIssueCache']);
  const previous = new Set(data.hueHealthIssueCache || []);
  const current = extractIssueKeys(report);

  for (const [ip, bridge] of Object.entries(report.bridges || {})) {
    const bridgeLabel = bridge.name || ip;
    if (bridge.status === 'offline' && !previous.has(`bridge-offline:${ip}`)) {
      chrome.notifications.create(`hue-bridge-offline-${ip}`, {
        type: 'basic',
        iconUrl: 'images/icon128.png',
        title: 'Hue bridge offline',
        message: `${bridgeLabel} kan inte nås just nu.`,
      });
    }
    for (const light of bridge.unreachableLights || []) {
      const key = `light-offline:${ip}:${light.id}`;
      if (!previous.has(key)) {
        chrome.notifications.create(`hue-light-offline-${ip}-${light.id}`, {
          type: 'basic',
          iconUrl: 'images/icon128.png',
          title: 'Hue light unreachable',
          message: `${light.name} på ${bridgeLabel} verkar vara offline.`,
        });
      }
    }
    for (const sensor of bridge.lowBatterySensors || []) {
      const key = `battery:${ip}:${sensor.id}`;
      if (!previous.has(key)) {
        chrome.notifications.create(`hue-low-battery-${ip}-${sensor.id}`, {
          type: 'basic',
          iconUrl: 'images/icon128.png',
          title: 'Hue low battery',
          message: `${sensor.name} på ${bridgeLabel} har låg batterinivå (${sensor.battery}%).`,
        });
      }
    }
  }

  await chrome.storage.local.set({ hueHealthIssueCache: [...current] });
}

async function runHealthCheck() {
  const bridgeMap = await getBridges();
  const report = {
    lastChecked: new Date().toISOString(),
    bridges: {},
  };

  for (const [ip, bridge] of Object.entries(bridgeMap)) {
    const bridgeInfo = { ip, ...bridge };
    const data = await apiRequest(bridgeInfo, 'GET', '');
    report.bridges[ip] = data && !data[0]?.error
      ? buildHealthReportForBridge(bridgeInfo, data)
      : buildOfflineHealthReport(bridgeInfo);
  }

  await chrome.storage.local.set({ hueHealthReport: report });
  await notifyNewIssues(report);
  return report;
}

async function ensureAlarms() {
  await chrome.alarms.create(SCHEDULE_ALARM, { periodInMinutes: 1 });
  await chrome.alarms.create(HEALTH_ALARM, { periodInMinutes: 30 });
}

chrome.commands.onCommand.addListener(async (command) => {
  try {
    if (command === 'hue-all-on') await hueAll(true);
    if (command === 'hue-all-off') await hueAll(false);
  } catch (error) {
    console.error('Command error:', error);
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === SCHEDULE_ALARM) await processSchedules();
  if (alarm.name === HEALTH_ALARM) await runHealthCheck();
});

chrome.runtime.onInstalled.addListener(async () => {
  await ensureAlarms();
  await processSchedules();
  await runHealthCheck();
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarms();
  await processSchedules();
  await runHealthCheck();
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'local') return;
  if (changes.hueSchedules) await processSchedules();
  if (changes.hueBridges) await runHealthCheck();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'runHealthCheck') {
    runHealthCheck().then(report => sendResponse({ ok: true, report })).catch(error => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  if (message?.type === 'processSchedules') {
    processSchedules().then(() => sendResponse({ ok: true })).catch(error => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

ensureAlarms().catch(error => console.error('Failed to ensure alarms:', error));
