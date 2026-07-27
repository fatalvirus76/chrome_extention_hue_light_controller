// Use 'browser' for Firefox compatibility, fallback to 'chrome'
const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

document.addEventListener('DOMContentLoaded', () => {
    // --- I18N & LANGUAGE SUPPORT ---
    const i18n = {
        en: {
            // General UI
            hueController: "Hue Controller", allOn: "Turn on all", allOff: "Turn off all", fontSize: "Font Size", addNewBridge: "Add New Bridge", findNewLights: "Find New Lights", refreshData: "Refresh Data", groups: "Groups", lights: "Lights", scenes: "Scenes", sensors: "Sensors", settings: "Settings", mirroring: "Mirroring", donate: "Donate", searchPlaceholder: "Search lights/groups...",
            // Panels
            controlPanelPlaceholder: "Select a light or group to see controls.", dynamicEffects: "Dynamic Effects", timers: "Timers", turnOff: "Turn Off", turnOn: "Turn On", brightness: "Brightness", colorTemperature: "Color Temperature", color: "Color", randomColor: "Random Color", favoriteColors: "Favorite Colors (Right-click to save)", transitionTime: "Transition Time", stopEffect: "Stop Effect", wakeUpSleepTimers: "Wake-up & Sleep Timers", targetDevice: "Target Device", startWakeUp: "Start Wake-up (30 min)", startSleep: "Start Sleep (30 min)", screenMirroring: "Screen Mirroring (Sync)", mirroringNote: "This will open a new tab to handle screen capture securely.", openMirroringTab: "Open Mirroring Tab", speed: "Speed", supportTheProject: "Support the Project", supportTheProjectDesc: "If you find this extension useful, please consider donating to support its continued development. Every little bit helps!", copy: "Copy", copied: "Copied!",
            // Settings Panel
            backupRestore: "Backup & Restore", backupDescription: "Download a full backup of your bridge configuration (lights, groups, scenes, rules, etc.) as a JSON file.", downloadBackup: "Download Backup", bridgeConfig: "Bridge Configuration", bridgeName: "Bridge Name", timezone: "Timezone", saveSettings: "Save Settings", settingsSaved: "Settings Saved!", settingsSaveError: "Error saving settings.",
            // Modals & Prompts
            addBridgeTitle: "Add New Bridge", searchingForBridges: "Searching for bridges on your network...", bridgeFound: "Bridge Found!", pressLinkButton: (ip) => `Found a bridge at ${ip}. Press the big round button on the bridge, then click "Connect".`, connect: "Connect", cancel: "Cancel", connecting: "Connecting...", success: "Success!", connectedToBridge: (name) => `Connected to bridge "${name}"!`, error: "Error", linkButtonNotPressed: "The link button was not pressed. Please try again.", unknownError: (data) => `An error occurred: ${data}`, noBridgeFound: "No bridge found automatically. Please enter IP address manually:", inputRequired: "Input Required", ok: "OK",
            // Context Menu
            rename: "Rename", identify: "Identify", saveAsScene: "Save as Scene", duplicateScene: "Duplicate Scene", delete: "Delete", showInfo: "Show Info", deviceInfo: "Device Info", copyToGroup: "Copy to Group...", copyScene: "Copy Scene", selectTargetGroup: "Select target group:",
            // Actions
            confirmDeletion: "Confirm Deletion", areYouSureDelete: (type, name) => `Are you sure you want to delete the ${type} "${name}"? This cannot be undone.`, createNewGroup: "Create New Group", noLightsForGroup: "No lights available to create a group.", newGroupName: "New group name", create: "Create", provideNameAndLights: "Please provide a name and select at least one light.", enterSceneName: (name) => `Enter name for new scene based on "${name}":`, enterSceneCopyName: (name) => `Enter name for copy of "${name}":`, searchingForLights: "The bridge is now searching for new lights. This can take up to a minute.", searchComplete: "Search Complete", lightListUpdated: "The light list has been updated.", timerStarted: "Timer Started", wakeUpTimerStarted: "The wake-up timer has started for the selected device.", sleepTimerStarted: "The sleep timer has started for the selected device.", noTarget: "No Target", selectMirrorTarget: "Please select a target device for mirroring.", group: "group", light: "light", scene: "scene", sensor: "sensor",
            // Touchlink
            touchlink: "Touchlink", touchlinkScan: "Touchlink Scan", touchlinkInstructions: "Touchlink is a feature to find and pair lights that are very close to your Hue Bridge. Bring the light you want to add near the bridge and click 'Start Scan'. The scan will be active for 30 seconds.", startScan: "Start Scan", scanning: "Scanning...", scanComplete: "Scan Complete", touchlinkScanComplete: "Touchlink scan is complete. If any new lights were found, they should now appear in your lights list after a refresh.",
        },
        sv: {
            // General UI
            hueController: "Hue Controller", allOn: "Tänd alla", allOff: "Släck alla", fontSize: "Textstorlek", addNewBridge: "Lägg till ny brygga", findNewLights: "Hitta nya lampor", refreshData: "Uppdatera data", groups: "Grupper", lights: "Lampor", scenes: "Scener", sensors: "Sensorer", settings: "Inställningar", mirroring: "Spegling", donate: "Donera", searchPlaceholder: "Sök lampor/grupper...",
            // Panels
            controlPanelPlaceholder: "Välj en lampa eller grupp för att se kontroller.", dynamicEffects: "Dynamiska effekter", timers: "Timer", turnOff: "Släck", turnOn: "Tänd", brightness: "Ljusstyrka", colorTemperature: "Färgtemperatur", color: "Färg", randomColor: "Slumpmässig färg", favoriteColors: "Favoritfärger (Högerklicka för att spara)", transitionTime: "Övergångstid", stopEffect: "Stoppa effekt", wakeUpSleepTimers: "Väcknings- & Insomningstimer", targetDevice: "Målenhet", startWakeUp: "Starta väckning (30 min)", startSleep: "Starta insomning (30 min)", screenMirroring: "Skärmspegling (Sync)", mirroringNote: "Detta öppnar en ny flik för att hantera skärminspelning säkert.", openMirroringTab: "Öppna speglingsflik", speed: "Hastighet", supportTheProject: "Stöd projektet", supportTheProjectDesc: "Om du tycker att detta tillägg är användbart, överväg att donera för att stödja dess fortsatta utveckling. Varje litet bidrag hjälper!", copy: "Kopiera", copied: "Kopierat!",
            // Settings Panel
            backupRestore: "Backup & Återställning", backupDescription: "Ladda ner en komplett backup av din bryggas konfiguration (lampor, grupper, scener, regler, etc.) som en JSON-fil.", downloadBackup: "Ladda ner Backup", bridgeConfig: "Konfiguration av Brygga", bridgeName: "Bryggans namn", timezone: "Tidszon", saveSettings: "Spara Inställningar", settingsSaved: "Inställningar sparade!", settingsSaveError: "Fel vid sparning av inställningar.",
            // Modals & Prompts
            addBridgeTitle: "Lägg till ny brygga", searchingForBridges: "Söker efter bryggor på ditt nätverk...", bridgeFound: "Brygga hittad!", pressLinkButton: (ip) => `Hittade en brygga på ${ip}. Tryck på den stora runda knappen på bryggan och klicka sedan på "Anslut".`, connect: "Anslut", cancel: "Avbryt", connecting: "Ansluter...", success: "Lyckades!", connectedToBridge: (name) => `Ansluten till bryggan "${name}"!`, error: "Fel", linkButtonNotPressed: "Länkknappen trycktes inte. Försök igen.", unknownError: (data) => `Ett okänt fel inträffade: ${data}`, noBridgeFound: "Ingen brygga hittades automatiskt. Ange IP-adress manuellt:", inputRequired: "Inmatning krävs", ok: "OK",
            // Context Menu
            rename: "Byt namn", identify: "Identifiera", saveAsScene: "Spara som scen", duplicateScene: "Duplicera scen", delete: "Ta bort", showInfo: "Visa Info", deviceInfo: "Enhetsinformation", copyToGroup: "Kopiera till Grupp...", copyScene: "Kopiera Scen", selectTargetGroup: "Välj målgrupp:",
            // Actions
            confirmDeletion: "Bekräfta borttagning", areYouSureDelete: (type, name) => `Är du säker på att du vill ta bort ${type} "${name}"? Detta kan inte ångras.`, createNewGroup: "Skapa ny grupp", noLightsForGroup: "Inga lampor tillgängliga för att skapa en grupp.", newGroupName: "Nytt gruppnamn", create: "Skapa", provideNameAndLights: "Ange ett namn och välj minst en lampa.", enterSceneName: (name) => `Ange namn för ny scen baserad på "${name}":`, enterSceneCopyName: (name) => `Ange namn för kopia av "${name}":`, searchingForLights: "Bryggan söker nu efter nya lampor. Detta kan ta upp till en minut.", searchComplete: "Sökning slutförd", lightListUpdated: "Lamplistan har uppdaterats.", timerStarted: "Timer startad", wakeUpTimerStarted: "Väckningstimern har startat för den valda enheten.", sleepTimerStarted: "Insomningstimern har startat för den valda enheten.", noTarget: "Inget mål", selectMirrorTarget: "Välj en målenhet för spegling.", group: "gruppen", light: "lampan", scene: "scenen", sensor: "sensorn",
            // Touchlink
            touchlink: "Touchlink", touchlinkScan: "Touchlink-sökning", touchlinkInstructions: "Touchlink är en funktion för att hitta och para ihop lampor som är väldigt nära din Hue Bridge. Placera lampan du vill lägga till nära bryggan och klicka på 'Starta sökning'. Sökningen är aktiv i 30 sekunder.", startScan: "Starta sökning", scanning: "Söker...", scanComplete: "Sökning slutförd", touchlinkScanComplete: "Touchlink-sökningen är slutförd. Om några nya lampor hittades bör de nu synas i din lamplista efter en uppdatering.",
        }
    };

    Object.assign(i18n.en, {
        quickPanel: "Quick Panel", schedulesPanel: "Schedules", favoriteScenes: "Favorite Scenes", noFavoriteScenes: "No favorite scenes yet.",
        addToFavorites: "Add to Favorites", removeFromFavorites: "Remove from Favorites", allBridgesOn: "All Bridges On", allBridgesOff: "All Bridges Off",
        bridgeManagement: "Bridge Management", setDefaultBridge: "Set Default", defaultBridge: "Default", activeBridge: "Active",
        removeBridge: "Remove", testConnection: "Test", renameLocally: "Rename Locally", syncAllBridges: "Sync All Bridges",
        deviceHealth: "Device Health", refreshHealth: "Refresh Health", noHealthWarnings: "No warnings detected.",
        healthLastUpdated: "Last checked", lowBattery: "Low battery", unreachable: "Offline lights", staleSensors: "Stale sensors",
        bridgeOffline: "Bridge offline", bridgeOnline: "Bridge online", automationName: "Automation Name", scheduleTime: "Time",
        scheduleDays: "Days", scheduleAction: "Action", scheduleScene: "Scene", addAutomation: "Add Automation", savedAutomations: "Saved Automations",
        noAutomations: "No automations created yet.", updateRate: "Update Rate", intensity: "Intensity", mirroringMode: "Mirroring Mode",
        singleZone: "Single Zone", dualZone: "Dual Zone", quadZone: "Quad Zone", leftZone: "Left", rightZone: "Right",
        topLeftZone: "Top Left", topRightZone: "Top Right", bottomLeftZone: "Bottom Left", bottomRightZone: "Bottom Right",
        runNow: "Run Now", chooseTarget: "Choose Target", scheduleSaved: "Automation saved!", scheduleDeleted: "Automation deleted.",
        sceneActionUnavailable: "Scene automations are only available for the selected bridge.", healthSummary: "Health Summary",
        favoriteSceneApplied: "Favorite scene applied.", currentBridgeActions: "Current Bridge", multiBridgeActions: "Multi-Bridge",
        scheduleTarget: "Target", scheduleForAllBridges: "All bridges", scheduleForCurrentBridge: "Selected bridge", enabled: "Enabled",
        editAutomation: "Edit", updateAutomation: "Update Automation", cancelEdit: "Cancel Edit", duplicateAutomation: "Duplicate",
        nextRun: "Next run", never: "Never", editingAutomation: "Editing automation", smoothing: "Smoothing",
        saturation: "Saturation", zoneMapping: "Zone Mapping", liveZones: "Live Zones", mirroringTips: "Map each screen zone to a light or group, then fine-tune intensity, smoothing and saturation.",
        controlCenter: "Control Center", bridgeHealthLive: "Bridge health, favorites and quick actions in one place"
    });

    Object.assign(i18n.sv, {
        quickPanel: "Snabbpanel", schedulesPanel: "Scheman", favoriteScenes: "Favoritscener", noFavoriteScenes: "Inga favoritscener ännu.",
        addToFavorites: "Lägg till favorit", removeFromFavorites: "Ta bort favorit", allBridgesOn: "Tänd alla bryggor", allBridgesOff: "Släck alla bryggor",
        bridgeManagement: "Brygg-hantering", setDefaultBridge: "Sätt som standard", defaultBridge: "Standard", activeBridge: "Aktiv",
        removeBridge: "Ta bort", testConnection: "Testa", renameLocally: "Byt namn lokalt", syncAllBridges: "Synka alla bryggor",
        deviceHealth: "Enhetshälsa", refreshHealth: "Uppdatera hälsa", noHealthWarnings: "Inga varningar hittades.",
        healthLastUpdated: "Senast kontrollerad", lowBattery: "Lågt batteri", unreachable: "Otillgängliga lampor", staleSensors: "Inaktiva sensorer",
        bridgeOffline: "Brygga offline", bridgeOnline: "Brygga online", automationName: "Automationsnamn", scheduleTime: "Tid",
        scheduleDays: "Dagar", scheduleAction: "Åtgärd", scheduleScene: "Scen", addAutomation: "Lägg till automation", savedAutomations: "Sparade automationer",
        noAutomations: "Inga automationer skapade ännu.", updateRate: "Uppdateringshastighet", intensity: "Intensitet", mirroringMode: "Spegelläge",
        singleZone: "En zon", dualZone: "Två zoner", quadZone: "Fyra zoner", leftZone: "Vänster", rightZone: "Höger",
        topLeftZone: "Övre vänster", topRightZone: "Övre höger", bottomLeftZone: "Nedre vänster", bottomRightZone: "Nedre höger",
        runNow: "Kör nu", chooseTarget: "Välj mål", scheduleSaved: "Automation sparad!", scheduleDeleted: "Automation borttagen.",
        sceneActionUnavailable: "Scen-automationer fungerar bara för den valda bryggan.", healthSummary: "Hälsosammanfattning",
        favoriteSceneApplied: "Favoritscen aktiverad.", currentBridgeActions: "Aktiv brygga", multiBridgeActions: "Flera bryggor",
        scheduleTarget: "Mål", scheduleForAllBridges: "Alla bryggor", scheduleForCurrentBridge: "Vald brygga", enabled: "Aktiv",
        editAutomation: "Redigera", updateAutomation: "Uppdatera automation", cancelEdit: "Avbryt redigering", duplicateAutomation: "Duplicera",
        nextRun: "Nästa körning", never: "Aldrig", editingAutomation: "Redigerar automation", smoothing: "Utjämning",
        saturation: "Mättnad", zoneMapping: "Zonmappning", liveZones: "Live-zoner", mirroringTips: "Koppla varje skärmzon till en lampa eller grupp och finjustera sedan intensitet, utjämning och mättnad.",
        controlCenter: "Kontrollcenter", bridgeHealthLive: "Brygghälsa, favoriter och snabbåtgärder på ett ställe"
    });

    // --- GLOBAL STATE ---
    const state = {
        bridges: {}, currentBridgeIp: null, currentUsername: null, allData: {}, selectedTarget: null,
        effectInterval: null, effectStateCounter: 0, currentEffect: null, favoriteColors: [], favoriteSceneIds: [],
        schedules: [], currentScheduleEditId: null, healthReport: null, mirroringSettings: null, defaultBridgeIp: null, language: 'sv',
    };

    // --- UI ELEMENT REFERENCES ---
    const ui = {
        languageSelector: document.getElementById('language-selector'), bridgeSelector: document.getElementById('bridge-selector'), themeSelector: document.getElementById('theme-selector'),
        fontSizeSlider: document.getElementById('font-size-slider'), fontSizeValue: document.getElementById('font-size-value'), addBridgeBtn: document.getElementById('add-bridge-btn'),
        findLightsBtn: document.getElementById('find-lights-btn'), touchlinkBtn: document.getElementById('touchlink-btn'), refreshBtn: document.getElementById('refresh-btn'),
        allOnBtn: document.getElementById('all-on-btn'), allOffBtn: document.getElementById('all-off-btn'), tabButtons: document.getElementById('tab-buttons'),
        tabContent: document.getElementById('tab-content'), controlPanelContainer: document.getElementById('control-panel-container'), 
        rightPanelTabs: document.getElementById('right-panel-tabs'), effectsPanel: document.getElementById('effects-panel'), timersPanel: document.getElementById('timers-panel'),
        mirrorPanel: document.getElementById('mirror-panel'), settingsPanel: document.getElementById('settings-panel'), donatePanel: document.getElementById('donate-panel'),
        groupsList: document.getElementById('groups-list'), lightsList: document.getElementById('lights-list'), scenesList: document.getElementById('scenes-list'),
        sensorsList: document.getElementById('sensors-list'), searchInput: document.getElementById('search-input'), modal: document.getElementById('modal'),
        modalTitle: document.getElementById('modal-title'), modalContent: document.getElementById('modal-content'), modalButtons: document.getElementById('modal-buttons'),
        contextMenu: document.getElementById('context-menu')
    };

    // --- HELPER & API FUNCTIONS ---
    function t(key, ...args) {
        const stringTemplate = i18n[state.language]?.[key] || i18n.en[key] || key;
        return typeof stringTemplate === 'function' ? stringTemplate(...args) : stringTemplate;
    }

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

    function xyToRgb(x, y, bri = 254) {
        const Y = bri / 254.0;
        const X = (Y / y) * x;
        const Z = (Y / y) * (1 - x - y);
        let r = X * 1.656492 - Y * 0.354851 - Z * 0.255038;
        let g = -X * 0.707196 + Y * 1.655397 + Z * 0.036152;
        let b = X * 0.051713 - Y * 0.121364 + Z * 1.011530;
        [r, g, b] = [r, g, b].map(c => (c <= 0.0031308) ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
        return [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c * 255))));
    }
    
    function miredToKelvin(mired) { return Math.round(1000000 / mired); }

    function getCurrentTransitionTime() {
        const slider = document.getElementById('transition-slider');
        return slider ? parseInt(slider.value, 10) : 4;
    }

    function withTransition(body) {
        if (!body || body.transitiontime !== undefined) return body;
        return Object.keys(body).some(key => ['xy', 'bri', 'ct', 'hue', 'sat'].includes(key))
            ? { ...body, transitiontime: getCurrentTransitionTime() }
            : body;
    }

    function getRandomColorXy() {
        const palette = [
            [255, 99, 71], [255, 183, 77], [255, 221, 87], [0, 200, 255], [0, 255, 180], [144, 97, 249], [255, 105, 180]
        ];
        const [r, g, b] = palette[Math.floor(Math.random() * palette.length)];
        return rgbToXy(r, g, b);
    }

    function getDeviceOptions(includeAllLights = true) {
        const groups = Object.entries(state.allData.groups || {})
            .filter(([, group]) => group.type !== 'Entertainment')
            .map(([id, data]) => ({ value: `group-${id}`, label: `${t('group')}: ${data.name}` }));
        const lights = Object.entries(state.allData.lights || {})
            .map(([id, data]) => ({ value: `light-${id}`, label: `${t('light')}: ${data.name}` }));
        const options = includeAllLights ? [{ value: 'group-0', label: t('allOn') }] : [];
        return [...options, ...groups, ...lights];
    }

    function getSceneOptions() {
        return Object.entries(state.allData.scenes || {})
            .filter(([, scene]) => scene.type !== 'LightScene')
            .sort((a, b) => a[1].name.localeCompare(b[1].name))
            .map(([id, scene]) => ({ value: id, label: scene.name }));
    }

    function getMirrorZoneDefinitions(mode) {
        if (mode === 'dual') return [
            { key: 'left', label: t('leftZone') },
            { key: 'right', label: t('rightZone') },
        ];
        if (mode === 'quad') return [
            { key: 'topLeft', label: t('topLeftZone') },
            { key: 'topRight', label: t('topRightZone') },
            { key: 'bottomLeft', label: t('bottomLeftZone') },
            { key: 'bottomRight', label: t('bottomRightZone') },
        ];
        return [{ key: 'full', label: t('singleZone') }];
    }

    function isFavoriteScene(sceneId) {
        return state.favoriteSceneIds.includes(sceneId);
    }

    function formatScheduleDays(days = []) {
        const normalized = [...new Set(days.map(Number))].sort((a, b) => a - b);
        if (normalized.length === 7) return state.language === 'sv' ? 'Varje dag' : 'Every day';
        if (JSON.stringify(normalized) === JSON.stringify([1, 2, 3, 4, 5])) return state.language === 'sv' ? 'Vardagar' : 'Weekdays';
        if (JSON.stringify(normalized) === JSON.stringify([0, 6])) return state.language === 'sv' ? 'Helg' : 'Weekends';
        const shortNames = state.language === 'sv'
            ? ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör']
            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return normalized.map(day => shortNames[day]).join(', ');
    }

    function getHealthBridgeEntries() {
        return Object.entries(state.healthReport?.bridges || {});
    }

    function getNextRunForSchedule(schedule) {
        if (!schedule?.enabled || !schedule.time || !Array.isArray(schedule.days) || schedule.days.length === 0) return null;
        const [hours, minutes] = schedule.time.split(':').map(Number);
        const now = new Date();
        for (let offset = 0; offset < 8; offset++) {
            const candidate = new Date(now);
            candidate.setDate(now.getDate() + offset);
            candidate.setHours(hours, minutes, 0, 0);
            if (schedule.days.includes(candidate.getDay()) && candidate >= now) {
                return candidate;
            }
        }
        return null;
    }

    function formatNextRun(schedule) {
        const nextRun = getNextRunForSchedule(schedule);
        return nextRun ? nextRun.toLocaleString() : t('never');
    }

    function resetScheduleForm() {
        state.currentScheduleEditId = null;
        const nameInput = document.getElementById('schedule-name-input');
        const timeInput = document.getElementById('schedule-time-input');
        const bridgeScope = document.getElementById('schedule-bridge-scope');
        const targetSelect = document.getElementById('schedule-target-select');
        const actionSelect = document.getElementById('schedule-action-select');
        const sceneSelect = document.getElementById('schedule-scene-select');
        const enabledInput = document.getElementById('schedule-enabled-input');
        if (nameInput) nameInput.value = '';
        if (timeInput) timeInput.value = '07:00';
        if (bridgeScope) bridgeScope.value = 'current';
        if (targetSelect) targetSelect.value = 'group-0';
        if (actionSelect) actionSelect.value = 'on';
        if (sceneSelect) sceneSelect.value = sceneSelect.options[0]?.value || '';
        if (enabledInput) enabledInput.checked = true;
        document.querySelectorAll('.schedule-day').forEach(input => { input.checked = true; });
        const saveButton = document.getElementById('save-schedule-btn');
        if (saveButton) saveButton.textContent = t('addAutomation');
        const editState = document.getElementById('schedule-edit-state');
        if (editState) editState.classList.add('hidden');
        updateScheduleSceneState();
    }

    function populateScheduleForm(scheduleId, duplicate = false) {
        const schedule = state.schedules.find(item => item.id === scheduleId);
        if (!schedule) return;
        state.currentScheduleEditId = duplicate ? null : schedule.id;
        const nameInput = document.getElementById('schedule-name-input');
        const timeInput = document.getElementById('schedule-time-input');
        const bridgeScope = document.getElementById('schedule-bridge-scope');
        const targetSelect = document.getElementById('schedule-target-select');
        const actionSelect = document.getElementById('schedule-action-select');
        const sceneSelect = document.getElementById('schedule-scene-select');
        const enabledInput = document.getElementById('schedule-enabled-input');
        if (nameInput) nameInput.value = duplicate ? `${schedule.name || t('schedulesPanel')} (${state.language === 'sv' ? 'kopia' : 'copy'})` : (schedule.name || '');
        if (timeInput) timeInput.value = schedule.time || '07:00';
        if (bridgeScope) bridgeScope.value = schedule.bridgeScope || 'current';
        if (targetSelect) targetSelect.value = `${schedule.target?.type || 'group'}-${schedule.target?.id || '0'}`;
        if (actionSelect) actionSelect.value = schedule.action || 'on';
        if (sceneSelect) sceneSelect.value = schedule.sceneId || sceneSelect.options[0]?.value || '';
        if (enabledInput) enabledInput.checked = schedule.enabled !== false;
        document.querySelectorAll('.schedule-day').forEach(input => {
            input.checked = (schedule.days || []).includes(Number(input.value));
        });
        const saveButton = document.getElementById('save-schedule-btn');
        if (saveButton) saveButton.textContent = duplicate ? t('addAutomation') : t('updateAutomation');
        const editState = document.getElementById('schedule-edit-state');
        if (editState) editState.classList.toggle('hidden', duplicate);
        updateScheduleSceneState();
    }

    async function apiRequestForBridge(method, endpoint, body = null, bridgeIp, usernameOverride = null) {
        const ip = bridgeIp || state.currentBridgeIp;
        if (!ip) return null;
        const bridge = state.bridges[ip] || {};
        const username = usernameOverride || bridge.username || state.currentUsername || '';
        const user = (body && body.devicetype) ? '' : username;
        const url = `http://${ip}/api/${user ? user + '/' : ''}${endpoint}`;
        try {
            const options = { method };
            if (body) {
                options.headers = { 'Content-Type': 'application/json' };
                options.body = JSON.stringify(body);
            }
            const response = await fetch(url, options);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            if (method.toUpperCase() === 'DELETE') return response.status === 200 ? [{ success: true }] : [{ error: { description: 'Delete operation failed' } }];
            return await response.json();
        } catch (error) {
            console.error(`Bridge API request failed for ${ip}/${endpoint}:`, error);
            return [{ error: { description: 'Network error or permission issue' } }];
        }
    }

    async function sendCommandToBridge(bridgeIp, target, body) {
        if (!target) return;
        const { type, id } = target;
        const endpoint = type === 'light' ? `lights/${id}/state` : type === 'group' ? `groups/${id}/action` : '';
        if (!endpoint) return;
        return apiRequestForBridge('PUT', endpoint, withTransition(body), bridgeIp);
    }

    async function runAllBridgesCommand(body) {
        const ips = Object.keys(state.bridges || {});
        await Promise.all(ips.map(ip => sendCommandToBridge(ip, { type: 'group', id: '0' }, body)));
    }

    async function apiRequest(method, endpoint, body = null, ipOverride = null) {
         const ip = ipOverride || state.currentBridgeIp;
         if (!ip) return null;
         const user = (body && body.devicetype) ? '' : state.currentUsername || '';
         const url = `http://${ip}/api/${user ? user + '/' : ''}${endpoint}`;
         try {
             const options = { method };
             if (body) options.body = JSON.stringify(body);
             const response = await fetch(url, options);
             if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
             if (method.toUpperCase() === 'DELETE') return response.status === 200 ? [{success: true}] : [{error: {description: 'Delete operation failed'}}];
             return await response.json();
         } catch (error) {
             console.error(`API request failed for ${endpoint}:`, error);
             return [{error: {description: 'Network error or permission issue'}}];
         }
    }

    async function sendCommand(target, body, update = true) {
        if (!target) return;
        const { type, id } = target;
        let endpoint = '';
        if (type === 'light') endpoint = `lights/${id}/state`;
        else if (type === 'group') endpoint = `groups/${id}/action`;
        else return;
        if (Object.keys(body).some(k => ['on', 'xy', 'bri', 'ct'].includes(k))) stopEffect();
        await apiRequest('PUT', endpoint, withTransition(body));
        if (update) setTimeout(fetchAllData, 300);
    }

    // --- UI RENDERING ---
    function updateAllUIText() {
        document.querySelector('.brand__title').textContent = t('hueController');
        ui.allOnBtn.title = t('allOn');
        ui.allOffBtn.title = t('allOff');
        ui.fontSizeSlider.parentElement.title = t('fontSize');
        ui.addBridgeBtn.title = t('addNewBridge');
        ui.findLightsBtn.title = t('findNewLights');
        ui.touchlinkBtn.title = t('touchlinkScan');
        ui.refreshBtn.title = t('refreshData');
        ui.tabButtons.querySelector('[data-tab="groups"]').textContent = t('groups');
        ui.tabButtons.querySelector('[data-tab="lights"]').textContent = t('lights');
        ui.tabButtons.querySelector('[data-tab="scenes"]').textContent = t('scenes');
        ui.tabButtons.querySelector('[data-tab="sensors"]').textContent = t('sensors');
        ui.rightPanelTabs.querySelector('[data-panel="effects"]').textContent = t('dynamicEffects');
        ui.rightPanelTabs.querySelector('[data-panel="timers"]').textContent = t('schedulesPanel');
        ui.rightPanelTabs.querySelector('[data-panel="mirror"]').textContent = t('mirroring');
        ui.rightPanelTabs.querySelector('[data-panel="settings"]').textContent = t('settings');
        ui.rightPanelTabs.querySelector('[data-panel="donate"]').textContent = t('quickPanel');
        ui.searchInput.placeholder = t('searchPlaceholder');
        renderActiveTab();
        renderControlPanelContainer();
        renderRightPanel();
    }
    
    const createListItemElement = (type, id, name, subtext = '', active = false) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = `list-item p-3 rounded-md cursor-pointer transition-colors ${active ? 'active' : ''}`;
        itemDiv.dataset.type = type;
        itemDiv.dataset.id = id;
        const nameP = document.createElement('p');
        nameP.className = 'font-medium';
        nameP.textContent = name;
        itemDiv.appendChild(nameP);
        if (subtext) {
            const subtextP = document.createElement('p');
            subtextP.className = 'text-xs';
            subtextP.style.color = 'var(--text-secondary)';
            subtextP.textContent = subtext;
            itemDiv.appendChild(subtextP);
        }
        return itemDiv;
    };

    function createListHeader(titleKey, createAction) {
        const headerDiv = document.createElement('div');
        headerDiv.className = 'flex justify-between items-center p-2 scene-group-header font-bold text-sm';
        const titleSpan = document.createElement('span');
        titleSpan.textContent = t(titleKey);
        headerDiv.appendChild(titleSpan);
        if (createAction) {
            const createBtn = document.createElement('button');
            createBtn.className = 'btn-secondary p-1 rounded-md';
            createBtn.title = t('create');
            createBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>`;
            createBtn.onclick = (e) => { e.stopPropagation(); createAction(); };
            headerDiv.appendChild(createBtn);
        }
        return headerDiv;
    }

    function renderGroupsList() {
        const groups = state.allData.groups || {};
        const allLightsName = state.allData.config?.name ? `${state.allData.config.name} - ${t('allOn')}` : t('allOn');
        const sortedGroups = [ { id: '0', name: allLightsName }, ...Object.entries(groups).map(([id, g]) => ({ id, ...g })) ].sort((a, b) => a.name.localeCompare(b.name));
        ui.groupsList.innerHTML = '';
        ui.groupsList.appendChild(createListHeader('groups', promptForNewGroup));
        sortedGroups.forEach(g => {
            if (g.type === 'Entertainment') return;
            const item = createListItemElement('group', g.id, g.name, '', state.selectedTarget?.type === 'group' && state.selectedTarget?.id === g.id);
            ui.groupsList.appendChild(item);
        });
        attachListEventListeners();
    }

    function renderLightsList() {
        const lights = state.allData.lights || {};
        const sortedLights = Object.entries(lights).sort((a, b) => a[1].name.localeCompare(b[1].name));
        ui.lightsList.innerHTML = '';
        ui.lightsList.appendChild(createListHeader('lights', null));
        sortedLights.forEach(([id, l]) => {
            const item = createListItemElement('light', id, l.name, l.productname, state.selectedTarget?.type === 'light' && state.selectedTarget?.id === id);
            ui.lightsList.appendChild(item);
        });
        attachListEventListeners();
    }

    function renderScenesList() {
        const scenes = state.allData.scenes || {};
        const groups = state.allData.groups || {};
        ui.scenesList.innerHTML = '';
        ui.scenesList.appendChild(createListHeader('scenes', () => saveGroupAsScene('0')));
        const scenesByGroup = { misc: [] };
        for (const sceneId in scenes) {
            const scene = scenes[sceneId];
            if(scene.type === 'LightScene') continue;
            const groupId = scene.group || 'misc';
            if (!scenesByGroup[groupId]) scenesByGroup[groupId] = [];
            scenesByGroup[groupId].push({ id: sceneId, ...scene });
        }
        Object.entries(scenesByGroup).sort(([gidA], [gidB]) => (groups[gidA]?.name || 'Övrigt').localeCompare(groups[gidB]?.name || 'Övrigt')).forEach(([gid, sList]) => {
            const header = document.createElement('div');
            header.className = 'scene-group-header p-2 font-bold text-sm';
            header.textContent = groups[gid]?.name || 'Övriga Scener';
            ui.scenesList.appendChild(header);
            sList.sort((a, b) => a.name.localeCompare(b.name)).forEach(s => {
                const sceneItem = createListItemElement('scene', s.id, `${isFavoriteScene(s.id) ? '★ ' : ''}${s.name}`);
                ui.scenesList.appendChild(sceneItem);
            });
        });
        attachListEventListeners();
    }

    function renderSensorsList() {
        const sensors = state.allData.sensors || {};
        const config = state.allData.config || {};
        const sortedSensors = Object.entries(sensors).sort((a, b) => a[1].name.localeCompare(b[1].name));
        ui.sensorsList.innerHTML = '';
        ui.sensorsList.appendChild(createListHeader('sensors', null));
        if (config.name) {
            const bridgeItem = createListItemElement('bridge', '1', config.name, `Zigbee Channel: ${config.zigbeechannel}`);
            ui.sensorsList.appendChild(bridgeItem);
        }
        sortedSensors.forEach(([id, sensor]) => {
            if (id === "1") return;
            let subtextParts = [`Typ: ${sensor.type}`];
            if (sensor.state?.temperature !== undefined) subtextParts.push(`Temp: ${(sensor.state.temperature / 100).toFixed(2)}°C`);
            if (sensor.config?.battery !== undefined) subtextParts.push(`Batteri: ${sensor.config.battery}%`);
            if (sensor.state?.lastupdated && sensor.state.lastupdated !== 'none') {
                const updated = new Date(sensor.state.lastupdated + 'Z');
                const diff = (new Date() - updated) / 1000 / 60;
                const timeAgo = diff < 60 ? `${Math.round(diff)}m sedan` : `${Math.round(diff/60)}h sedan`;
                subtextParts.push(timeAgo);
            }
            const item = createListItemElement('sensor', id, sensor.name, subtextParts.join(' | '));
            ui.sensorsList.appendChild(item);
        });
        attachListEventListeners();
    }

    function renderRightPanel() {
        const activePanel = ui.rightPanelTabs.querySelector('.active')?.dataset.panel || 'donate';
        ['effects', 'timers', 'mirror', 'settings', 'donate'].forEach(panel => {
            ui[`${panel}Panel`].classList.toggle('hidden', panel !== activePanel);
        });

        switch(activePanel) {
            case 'effects': renderEffectsPanelContainer(); break;
            case 'timers': renderTimersPanel(); break;
            case 'mirror': renderMirrorPanel(); break;
            case 'settings': renderSettingsPanel(); break;
            case 'donate': renderDonatePanel(); break;
        }
    }

    function renderControlPanelContainer() {
        ui.controlPanelContainer.innerHTML = '';
        const target = state.selectedTarget;
        
        let itemData, stateData, isOn, bri, ct, colorCapable, ctCapable;

        if (!target || (target.type !== 'light' && target.type !== 'group')) {
            ui.controlPanelContainer.innerHTML = `<div class="text-center m-auto" style="color: var(--text-secondary);">${t('controlPanelPlaceholder')}</div>`;
            return;
        }
        
        if (target.type === 'group' && target.id === '0') {
            const lightsOn = Object.values(state.allData.lights || {}).some(l => l.state.on);
            itemData = { name: t('allOn') };
            stateData = {};
            isOn = lightsOn;
            bri = lightsOn ? 127 : 0;
            ct = 366;
            colorCapable = true;
            ctCapable = true;
        } else {
            itemData = state.allData[target.type + 's']?.[target.id];
            if (!itemData) return;
            stateData = (target.type === 'group') ? itemData.action : itemData.state;
            isOn = (target.type === 'group') ? itemData.state.any_on : stateData.on;
            bri = stateData.bri || 0;
            ct = stateData.ct;
            colorCapable = target.type === 'group' || (itemData.state && itemData.state.xy);
            ctCapable = target.type === 'group' || (itemData.capabilities?.control?.ct);
        }

        ui.controlPanelContainer.innerHTML = `
            <h2 class="text-2xl font-bold flex-shrink-0">${itemData.name}</h2>
            <div class="space-y-4 mt-4 flex-grow">
                <div><button id="on-off-btn" class="w-full py-3 rounded-lg font-bold transition-colors ${isOn ? 'btn-negative' : 'btn-positive'}">${isOn ? t('turnOff') : t('turnOn')}</button></div>
                <div class="space-y-2">
                    <label for="brightness-slider" class="font-medium flex justify-between"><span>${t('brightness')}</span> <span id="bri-value">${bri}</span></label>
                    <input type="range" id="brightness-slider" min="1" max="254" value="${bri}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                    <div class="flex justify-between gap-2">${[25, 50, 75, 100].map(p => `<button class="bri-preset-btn flex-1 btn-secondary text-xs py-1 rounded" data-value="${p}">${p}%</button>`).join('')}</div>
                </div>
                <div class="space-y-2 ${ctCapable ? '' : 'hidden'}">
                    <label for="ct-slider" class="font-medium flex justify-between"><span>${t('colorTemperature')}</span> <span id="ct-value">${ct ? miredToKelvin(ct) : '-'}K</span></label>
                    <input type="range" id="ct-slider" min="153" max="500" value="${ct || 366}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <input type="color" id="color-picker" ${colorCapable ? '' : 'disabled'}>
                    <button id="random-color-btn" class="btn-secondary rounded-lg font-semibold" ${colorCapable ? '' : 'disabled'}>${t('randomColor')}</button>
                </div>
                <div class="space-y-2">
                    <label class="font-medium">${t('favoriteColors')}</label>
                    <div id="favorite-colors" class="flex justify-between gap-2"></div>
                </div>
                <div class="space-y-2">
                    <label for="transition-slider" class="font-medium flex justify-between"><span>${t('transitionTime')}</span> <span id="tt-value">0.4s</span></label>
                    <input type="range" id="transition-slider" min="0" max="100" value="4" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                </div>
            </div>
        `;
        attachControlPanelEventListeners();
    }

    function renderEffectsPanelContainer() {
       const effects = [
           { name: "Color Loop", id: "colorloop" }, { name: "Candlelight", id: "candle" }, { name: "Fireplace", id: "fireplace" },
           { name: "Thunder", id: "thunderstorm" }, { name: "Police Siren", id: "police" }, { name: "Ocean Waves", id: "ocean" },
           { name: "Disco", id: "disco" }, { name: "Aurora", id: "aurora" }, { name: "Sunrise", id: "sunrise" },
           { name: "Rainbow", id: "rainbow" }, { name: "Alert", id: "alert" }, { name: "Starlight", id: "starlight" },
           { name: "TV Flicker", id: "tv_flicker" }, { name: "Höstlöv", id: "autumn" },
           { name: "Norrsken", id: "northern_lights" }, { name: "Regnskog", id: "rainforest" },
           { name: "Solnedgång", id: "sunset" }, { name: "Neonstad", id: "neon_city" },
           { name: "Avslappning", id: "relaxation" }, { name: "Stjärnklar Natt", id: "starry_night" },
           { name: "Energi", id: "energy" }
       ];
       ui.effectsPanel.innerHTML = `
           <h2 class="text-2xl font-bold flex-shrink-0">${t('dynamicEffects')}</h2>
           <div class="mt-4 space-y-4">
               <div class="grid grid-cols-3 gap-2">${effects.map(e => `<button class="effect-btn btn-secondary text-xs p-1 rounded" data-effect="${e.id}">${e.name}</button>`).join('')}</div>
               <div class="space-y-2">
                   <label for="speed-slider" class="font-medium flex justify-between"><span>${t('speed')}</span></label>
                   <input type="range" id="speed-slider" min="100" max="2000" value="1000" step="100" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
               </div>
               <button id="stop-effect-btn" class="w-full py-2 rounded-lg font-bold btn-negative transition-colors">${t('stopEffect')}</button>
           </div>
       `;
       attachEffectsPanelEventListeners();
    }

    function renderTimersPanel() {
        const options = getDeviceOptions().map(option => `<option value="${option.value}">${option.label}</option>`).join('');
        const scenes = getSceneOptions();
        const sceneOptions = scenes.map(option => `<option value="${option.value}">${option.label}</option>`).join('');
        const dayLabels = state.language === 'sv'
            ? ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör']
            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        ui.timersPanel.innerHTML = `
            <div class="space-y-5">
                <div class="space-y-4">
                    <h3 class="font-bold text-lg">${t('wakeUpSleepTimers')}</h3>
                    <div>
                        <label for="timer-target-select" class="block text-sm font-medium mb-1">${t('targetDevice')}</label>
                        <select id="timer-target-select" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">${options}</select>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <button id="wakeup-btn" class="w-full btn-positive text-white font-semibold py-2 px-4 rounded-md">${t('startWakeUp')}</button>
                        <button id="sleep-btn" class="w-full btn-negative text-white font-semibold py-2 px-4 rounded-md">${t('startSleep')}</button>
                    </div>
                </div>
                <div class="space-y-4" style="border-top: 1px solid var(--border-color); padding-top: 16px;">
                    <div class="flex items-center justify-between gap-2">
                        <h3 class="font-bold text-lg">${t('schedulesPanel')}</h3>
                        <div id="schedule-edit-state" class="hidden text-xs px-2 py-1 rounded-md" style="background-color: var(--bg-soft); border: 1px solid var(--border-color); color: var(--text-secondary);">${t('editingAutomation')}</div>
                    </div>
                    <input id="schedule-name-input" type="text" placeholder="${t('automationName')}" class="w-full px-3 py-2 rounded-md" style="background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);">
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label for="schedule-time-input" class="block text-sm font-medium mb-1">${t('scheduleTime')}</label>
                            <input id="schedule-time-input" type="time" class="w-full px-3 py-2 rounded-md" style="background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);" value="07:00">
                        </div>
                        <div>
                            <label for="schedule-bridge-scope" class="block text-sm font-medium mb-1">${t('bridgeName')}</label>
                            <select id="schedule-bridge-scope" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">
                                <option value="current">${t('scheduleForCurrentBridge')}</option>
                                <option value="all">${t('scheduleForAllBridges')}</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-2">${t('scheduleDays')}</label>
                        <div class="grid grid-cols-7 gap-1">${dayLabels.map((label, day) => `<label class="text-xs p-2 rounded-md text-center" style="background-color: var(--bg-soft);"><input type="checkbox" class="schedule-day mr-1" value="${day}" checked>${label}</label>`).join('')}</div>
                    </div>
                    <div>
                        <label for="schedule-target-select" class="block text-sm font-medium mb-1">${t('scheduleTarget')}</label>
                        <select id="schedule-target-select" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">${options}</select>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label for="schedule-action-select" class="block text-sm font-medium mb-1">${t('scheduleAction')}</label>
                            <select id="schedule-action-select" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">
                                <option value="on">${t('turnOn')}</option>
                                <option value="off">${t('turnOff')}</option>
                                <option value="scene">${t('scheduleScene')}</option>
                            </select>
                        </div>
                        <div>
                            <label for="schedule-scene-select" class="block text-sm font-medium mb-1">${t('scheduleScene')}</label>
                            <select id="schedule-scene-select" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">${sceneOptions || `<option value="">-</option>`}</select>
                        </div>
                    </div>
                    <label class="flex items-center gap-2 text-sm"><input id="schedule-enabled-input" type="checkbox" checked> ${t('enabled')}</label>
                    <div class="grid grid-cols-2 gap-2">
                        <button id="save-schedule-btn" class="w-full btn-primary text-white font-semibold py-2 px-4 rounded-md">${t('addAutomation')}</button>
                        <button id="cancel-schedule-edit-btn" class="w-full btn-secondary font-semibold py-2 px-4 rounded-md">${t('cancelEdit')}</button>
                    </div>
                </div>
                <div class="space-y-3" style="border-top: 1px solid var(--border-color); padding-top: 16px;">
                    <h3 class="font-bold text-lg">${t('savedAutomations')}</h3>
                    <div id="schedule-list">${state.schedules.length === 0 ? `<div class="text-sm" style="color: var(--text-secondary);">${t('noAutomations')}</div>` : state.schedules.map(schedule => `
                        <div class="p-3 rounded-md" style="background-color: var(--bg-soft); border: 1px solid var(--border-color);">
                            <div class="flex justify-between gap-2 items-start">
                                <div>
                                    <div class="font-semibold">${schedule.name || t('schedulesPanel')}</div>
                                    <div class="text-xs" style="color: var(--text-secondary);">${schedule.time} · ${formatScheduleDays(schedule.days)} · ${schedule.bridgeScope === 'all' ? t('scheduleForAllBridges') : t('scheduleForCurrentBridge')}</div>
                                    <div class="text-xs" style="color: var(--text-secondary);">${t('nextRun')}: ${formatNextRun(schedule)}</div>
                                    <div class="text-xs" style="color: var(--text-secondary);">${schedule.action === 'scene' ? `${t('scheduleScene')}: ${(state.allData.scenes || {})[schedule.sceneId]?.name || schedule.sceneId}` : `${t('scheduleTarget')}: ${schedule.targetLabel || schedule.target?.type + ' ' + schedule.target?.id} · ${schedule.action === 'on' ? t('turnOn') : t('turnOff')}`}</div>
                                </div>
                                <label class="text-xs flex items-center gap-1"><input type="checkbox" class="schedule-toggle" data-id="${schedule.id}" ${schedule.enabled ? 'checked' : ''}> ${t('enabled')}</label>
                            </div>
                            <div class="grid grid-cols-2 gap-2 mt-3">
                                <button class="schedule-edit-btn btn-secondary text-xs py-2 rounded-md" data-id="${schedule.id}">${t('editAutomation')}</button>
                                <button class="schedule-duplicate-btn btn-secondary text-xs py-2 rounded-md" data-id="${schedule.id}">${t('duplicateAutomation')}</button>
                                <button class="schedule-run-btn btn-secondary text-xs py-2 rounded-md" data-id="${schedule.id}">${t('runNow')}</button>
                                <button class="schedule-delete-btn btn-negative text-white text-xs py-2 rounded-md" data-id="${schedule.id}">${t('delete')}</button>
                            </div>
                        </div>
                    `).join('')}</div>
                </div>
            </div>`;
        document.getElementById('wakeup-btn').onclick = () => startFadeTimer('in');
        document.getElementById('sleep-btn').onclick = () => startFadeTimer('out');
        document.getElementById('save-schedule-btn').onclick = saveScheduleFromForm;
        document.getElementById('cancel-schedule-edit-btn').onclick = resetScheduleForm;
        document.getElementById('schedule-action-select').onchange = updateScheduleSceneState;
        document.getElementById('schedule-bridge-scope').onchange = updateScheduleSceneState;
        document.querySelectorAll('.schedule-edit-btn').forEach(btn => btn.onclick = () => populateScheduleForm(btn.dataset.id));
        document.querySelectorAll('.schedule-duplicate-btn').forEach(btn => btn.onclick = () => populateScheduleForm(btn.dataset.id, true));
        document.querySelectorAll('.schedule-delete-btn').forEach(btn => btn.onclick = () => deleteSchedule(btn.dataset.id));
        document.querySelectorAll('.schedule-run-btn').forEach(btn => btn.onclick = () => runScheduleNow(btn.dataset.id));
        document.querySelectorAll('.schedule-toggle').forEach(toggle => toggle.onchange = () => toggleSchedule(toggle.dataset.id, toggle.checked));
        updateScheduleSceneState();
        if (state.currentScheduleEditId && state.schedules.some(schedule => schedule.id === state.currentScheduleEditId)) {
            populateScheduleForm(state.currentScheduleEditId);
        }
    }
    
    function renderMirrorPanel() {
        const deviceOptions = getDeviceOptions();
        const options = deviceOptions.map(option => `<option value="${option.value}">${option.label}</option>`).join('');
        const settings = state.mirroringSettings || {
            mode: 'single',
            updateRate: 500,
            intensity: 100,
            smoothing: 45,
            saturation: 100,
            zones: [{ key: 'full', target: { type: 'group', id: '0' }, targetLabel: t('allOn') }],
        };
        const mode = settings.mode || 'single';
        const zones = getMirrorZoneDefinitions(mode);
        const previewClass = mode === 'quad' ? 'mirror-layout-preview mirror-layout-preview--quad' : mode === 'dual' ? 'mirror-layout-preview mirror-layout-preview--dual' : 'mirror-layout-preview mirror-layout-preview--single';

        ui.mirrorPanel.innerHTML = `
            <div class="feature-stack">
                <section class="feature-card feature-card--hero">
                    <div class="section-header">
                        <div>
                            <div class="section-eyebrow">${t('liveZones')}</div>
                            <h3 class="section-title">${t('screenMirroring')}</h3>
                        </div>
                        <div class="status-chip status-chip--accent">${t('mirroringMode')}</div>
                    </div>
                    <p class="helper-text helper-text--warning">${t('mirroringNote')}</p>
                    <p class="helper-text">${t('mirroringTips')}</p>
                    <div class="${previewClass}">
                        ${zones.map(zone => {
                            const savedZone = settings.zones?.find(item => item.key === zone.key);
                            const selectedValue = savedZone?.target ? `${savedZone.target.type}-${savedZone.target.id}` : 'group-0';
                            const selectedLabel = deviceOptions.find(option => option.value === selectedValue)?.label || t('chooseTarget');
                            return `<div class="mirror-layout-cell"><span class="mirror-layout-cell__title">${zone.label}</span><span class="mirror-layout-cell__meta">${selectedLabel}</span></div>`;
                        }).join('')}
                    </div>
                </section>

                <section class="feature-card">
                    <div class="section-header">
                        <h4 class="section-title section-title--sm">${t('mirroringMode')}</h4>
                        <div class="inline-badges">
                            <span class="status-chip">${settings.updateRate}ms</span>
                            <span class="status-chip">${settings.intensity}%</span>
                        </div>
                    </div>
                    <div>
                        <label for="mirror-mode-select" class="block text-sm font-medium mb-1">${t('mirroringMode')}</label>
                        <select id="mirror-mode-select" class="w-full rounded-md p-2" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">
                            <option value="single" ${mode === 'single' ? 'selected' : ''}>${t('singleZone')}</option>
                            <option value="dual" ${mode === 'dual' ? 'selected' : ''}>${t('dualZone')}</option>
                            <option value="quad" ${mode === 'quad' ? 'selected' : ''}>${t('quadZone')}</option>
                        </select>
                    </div>
                    <div class="feature-grid-2">
                        <div>
                            <label for="mirror-update-rate" class="block text-sm font-medium mb-1">${t('updateRate')} <span id="mirror-update-rate-value">${settings.updateRate}ms</span></label>
                            <input id="mirror-update-rate" type="range" min="100" max="2000" step="100" value="${settings.updateRate}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                        </div>
                        <div>
                            <label for="mirror-intensity" class="block text-sm font-medium mb-1">${t('intensity')} <span id="mirror-intensity-value">${settings.intensity}%</span></label>
                            <input id="mirror-intensity" type="range" min="20" max="150" step="5" value="${settings.intensity}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                        </div>
                        <div>
                            <label for="mirror-smoothing" class="block text-sm font-medium mb-1">${t('smoothing')} <span id="mirror-smoothing-value">${settings.smoothing || 45}%</span></label>
                            <input id="mirror-smoothing" type="range" min="0" max="90" step="5" value="${settings.smoothing || 45}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                        </div>
                        <div>
                            <label for="mirror-saturation" class="block text-sm font-medium mb-1">${t('saturation')} <span id="mirror-saturation-value">${settings.saturation || 100}%</span></label>
                            <input id="mirror-saturation" type="range" min="50" max="180" step="5" value="${settings.saturation || 100}" class="w-full h-2 rounded-lg appearance-none cursor-pointer" style="background-color: var(--bg-tertiary);">
                        </div>
                    </div>
                </section>

                <section class="feature-card">
                    <div class="section-header">
                        <h4 class="section-title section-title--sm">${t('zoneMapping')}</h4>
                        <div class="status-chip">${zones.length}</div>
                    </div>
                    <div class="feature-stack feature-stack--tight">
                        ${zones.map(zone => {
                            const savedZone = settings.zones?.find(item => item.key === zone.key);
                            const selectedValue = savedZone?.target ? `${savedZone.target.type}-${savedZone.target.id}` : 'group-0';
                            return `
                                <div class="mapping-row">
                                    <div class="mapping-row__label">${zone.label}</div>
                                    <select class="mirror-zone-target w-full rounded-md p-2" data-zone="${zone.key}" style="background-color: var(--bg-tertiary); border: 1px solid var(--border-color);">
                                        ${options.replace(`value="${selectedValue}"`, `value="${selectedValue}" selected`)}
                                    </select>
                                </div>`;
                        }).join('')}
                    </div>
                </section>

                <button id="mirror-btn" class="w-full btn-primary text-white font-semibold py-3 px-4 rounded-md">${t('openMirroringTab')}</button>
            </div>`;

        document.getElementById('mirror-mode-select').onchange = () => {
            state.mirroringSettings = {
                ...settings,
                mode: document.getElementById('mirror-mode-select').value,
                smoothing: parseInt(document.getElementById('mirror-smoothing')?.value || settings.smoothing || 45, 10),
                saturation: parseInt(document.getElementById('mirror-saturation')?.value || settings.saturation || 100, 10),
            };
            renderMirrorPanel();
        };
        document.getElementById('mirror-update-rate').oninput = (e) => document.getElementById('mirror-update-rate-value').textContent = `${e.target.value}ms`;
        document.getElementById('mirror-intensity').oninput = (e) => document.getElementById('mirror-intensity-value').textContent = `${e.target.value}%`;
        document.getElementById('mirror-smoothing').oninput = (e) => document.getElementById('mirror-smoothing-value').textContent = `${e.target.value}%`;
        document.getElementById('mirror-saturation').oninput = (e) => document.getElementById('mirror-saturation-value').textContent = `${e.target.value}%`;
        document.getElementById('mirror-btn').onclick = async () => {
            const selectedMode = document.getElementById('mirror-mode-select').value;
            const zoneTargets = Array.from(document.querySelectorAll('.mirror-zone-target')).map(select => {
                const [type, id] = select.value.split('-');
                const targetLabel = deviceOptions.find(option => option.value === select.value)?.label || select.value;
                return { key: select.dataset.zone, target: { type, id }, targetLabel };
            });
            if (!zoneTargets.length) { showModal(t('noTarget'), t('selectMirrorTarget')); return; }
            const mirroringSettings = {
                mode: selectedMode,
                updateRate: parseInt(document.getElementById('mirror-update-rate').value, 10),
                intensity: parseInt(document.getElementById('mirror-intensity').value, 10),
                smoothing: parseInt(document.getElementById('mirror-smoothing').value, 10),
                saturation: parseInt(document.getElementById('mirror-saturation').value, 10),
                zones: zoneTargets,
                bridgeIp: state.currentBridgeIp,
                username: state.currentUsername,
            };
            state.mirroringSettings = mirroringSettings;
            await browserAPI.storage.local.set({ mirroringSettings });
            browserAPI.tabs.create({ url: browserAPI.runtime.getURL('mirror.html') });
        };
    }

    function renderDonatePanel() {
        const favoriteScenes = state.favoriteSceneIds
            .map(sceneId => ({ id: sceneId, scene: state.allData.scenes?.[sceneId] }))
            .filter(entry => !!entry.scene);

        ui.donatePanel.innerHTML = `
            <div class="feature-stack">
                <section class="feature-card feature-card--hero">
                    <div class="section-header">
                        <div>
                            <div class="section-eyebrow">${t('controlCenter')}</div>
                            <h2 class="section-title">${t('quickPanel')}</h2>
                        </div>
                        <div class="status-chip status-chip--accent">${Object.keys(state.bridges || {}).length}</div>
                    </div>
                    <p class="helper-text">${t('bridgeHealthLive')}</p>
                    <div class="feature-grid-2">
                        <button id="quick-current-on" class="btn-positive text-white py-3 rounded-md">${t('allOn')}</button>
                        <button id="quick-current-off" class="btn-negative text-white py-3 rounded-md">${t('allOff')}</button>
                        <button id="quick-all-bridges-on" class="btn-secondary py-3 rounded-md">${t('allBridgesOn')}</button>
                        <button id="quick-all-bridges-off" class="btn-secondary py-3 rounded-md">${t('allBridgesOff')}</button>
                    </div>
                </section>
                <section class="feature-card">
                    <div class="section-header">
                        <h3 class="section-title section-title--sm">${t('favoriteScenes')}</h3>
                        <div class="status-chip">${favoriteScenes.length}</div>
                    </div>
                    <div class="feature-stack feature-stack--tight">${favoriteScenes.length === 0 ? `<div class="helper-text">${t('noFavoriteScenes')}</div>` : favoriteScenes.map(({ id, scene }) => `
                        <button class="favorite-scene-btn quick-card-button" data-id="${id}">
                            <div class="font-semibold">★ ${scene.name}</div>
                            <div class="text-xs quick-card-button__meta">${scene.group ? (state.allData.groups?.[scene.group]?.name || scene.group) : state.currentBridgeIp}</div>
                        </button>
                    `).join('')}</div>
                </section>
                <section class="feature-card">
                    <div class="section-header">
                        <h3 class="section-title section-title--sm">${t('healthSummary')}</h3>
                        <div class="status-chip">${getHealthBridgeEntries().length}</div>
                    </div>
                    <div class="helper-text">${summarizeHealthReport()}</div>
                </section>
            </div>`;
        document.getElementById('quick-current-on').onclick = () => sendCommand({ type: 'group', id: '0' }, { on: true });
        document.getElementById('quick-current-off').onclick = () => sendCommand({ type: 'group', id: '0' }, { on: false });
        document.getElementById('quick-all-bridges-on').onclick = async () => await runAllBridgesCommand({ on: true });
        document.getElementById('quick-all-bridges-off').onclick = async () => await runAllBridgesCommand({ on: false });
        document.querySelectorAll('.favorite-scene-btn').forEach(button => button.onclick = () => applyFavoriteScene(button.dataset.id));
    }

    function renderSettingsPanel() {
        const config = state.allData.config || {};
        const currentDefaultIp = state.defaultBridgeIp || Object.keys(state.bridges || {})[0] || null;
        const bridgeCards = Object.entries(state.bridges || {}).map(([ip, bridge]) => `
            <div class="bridge-card">
                <div class="bridge-card__top">
                    <div>
                        <div class="font-semibold">${bridge.name || ip}</div>
                        <div class="text-xs bridge-card__meta">${ip}</div>
                    </div>
                    <div class="inline-badges">
                        ${ip === state.currentBridgeIp ? `<span class="status-chip status-chip--accent">${t('activeBridge')}</span>` : ''}
                        ${ip === currentDefaultIp ? `<span class="status-chip">${t('defaultBridge')}</span>` : ''}
                    </div>
                </div>
                <div class="feature-grid-2 bridge-card__actions">
                    <button class="bridge-manage-btn btn-secondary text-xs py-2 rounded-md" data-action="select" data-ip="${ip}">${t('connect')}</button>
                    <button class="bridge-manage-btn btn-secondary text-xs py-2 rounded-md" data-action="default" data-ip="${ip}">${t('setDefaultBridge')}</button>
                    <button class="bridge-manage-btn btn-secondary text-xs py-2 rounded-md" data-action="rename" data-ip="${ip}">${t('renameLocally')}</button>
                    <button class="bridge-manage-btn btn-secondary text-xs py-2 rounded-md" data-action="test" data-ip="${ip}">${t('testConnection')}</button>
                    <button class="bridge-manage-btn btn-negative text-white text-xs py-2 rounded-md col-span-2" data-action="remove" data-ip="${ip}">${t('removeBridge')}</button>
                </div>
            </div>`).join('');

        ui.settingsPanel.innerHTML = `
            <div class="feature-stack">
                <section class="feature-card">
                    <div class="section-header">
                        <div>
                            <div class="section-eyebrow">Hue</div>
                            <h3 class="section-title section-title--sm">${t('deviceHealth')}</h3>
                        </div>
                        <div class="status-chip">${getHealthBridgeEntries().length}</div>
                    </div>
                    <p class="helper-text">${summarizeHealthReport(true)}</p>
                    <button id="refresh-health-btn" class="w-full btn-secondary text-white font-semibold py-2 px-4 rounded-md">${t('refreshHealth')}</button>
                    <div class="feature-stack feature-stack--tight">${renderHealthDetailsHtml()}</div>
                </section>
                <section class="feature-card">
                    <div class="section-header">
                        <h3 class="section-title section-title--sm">${t('bridgeManagement')}</h3>
                        <div class="status-chip">${Object.keys(state.bridges || {}).length}</div>
                    </div>
                    <button id="sync-bridges-btn" class="w-full btn-secondary text-white font-semibold py-2 px-4 rounded-md">${t('syncAllBridges')}</button>
                    <div class="feature-stack feature-stack--tight">${bridgeCards || `<div class="helper-text">${t('noBridgeFound')}</div>`}</div>
                </section>
                <section class="feature-card">
                    <div class="section-header">
                        <h3 class="section-title section-title--sm">${t('backupRestore')}</h3>
                    </div>
                    <p class="helper-text">${t('backupDescription')}</p>
                    <button id="backup-btn" class="w-full btn-secondary text-white font-semibold py-2 px-4 rounded-md">${t('downloadBackup')}</button>
                </section>
                <section class="feature-card">
                    <div class="section-header">
                        <h3 class="section-title section-title--sm">${t('bridgeConfig')}</h3>
                    </div>
                    <div class="feature-stack feature-stack--tight">
                        <div>
                            <label for="config-bridge-name" class="block text-sm font-medium mb-1">${t('bridgeName')}</label>
                            <input type="text" id="config-bridge-name" value="${config.name || ''}" class="w-full px-3 py-2 rounded-md" style="background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);">
                        </div>
                        <div>
                            <label for="config-timezone" class="block text-sm font-medium mb-1">${t('timezone')}</label>
                            <input type="text" id="config-timezone" value="${config.timezone || ''}" class="w-full px-3 py-2 rounded-md" style="background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);">
                        </div>
                        <button id="save-config-btn" class="w-full btn-positive text-white font-semibold py-2 px-4 rounded-md">${t('saveSettings')}</button>
                    </div>
                </section>
            </div>`;
        attachSettingsPanelEventListeners();
    }
    
    const tabRenderers = {
        groups: renderGroupsList, lights: renderLightsList, scenes: renderScenesList, sensors: renderSensorsList,
    };

    function renderActiveTab() {
        const activeTabButton = ui.tabButtons.querySelector('button.active');
        if (activeTabButton) {
            const tabName = activeTabButton.dataset.tab;
            if (tabRenderers[tabName]) tabRenderers[tabName]();
        }
    }

    // --- EVENT LISTENERS ---
    function attachListEventListeners() {
        document.querySelectorAll('.list-item').forEach(item => {
            item.onclick = () => handleItemSelect(item.dataset.type, item.dataset.id);
            item.oncontextmenu = (e) => { e.preventDefault(); showContextMenu(e.clientX, e.clientY, item.dataset.type, item.dataset.id); };
        });
    }

    async function attachControlPanelEventListeners() {
        document.getElementById('on-off-btn').onclick = () => {
            const target = state.selectedTarget;
            let isOn;
            if (target.type === 'group' && target.id === '0') {
                isOn = Object.values(state.allData.lights || {}).some(l => l.state.on);
            } else {
                const itemData = state.allData[target.type + 's'][target.id];
                isOn = (target.type === 'group') ? itemData.state.any_on : itemData.state.on;
            }
            sendCommand(target, { on: !isOn });
        };
        const brightnessSlider = document.getElementById('brightness-slider');
        brightnessSlider.oninput = () => document.getElementById('bri-value').textContent = brightnessSlider.value;
        brightnessSlider.onchange = () => sendCommand(state.selectedTarget, { bri: parseInt(brightnessSlider.value) });
        document.querySelectorAll('.bri-preset-btn').forEach(btn => btn.onclick = () => sendCommand(state.selectedTarget, { bri: Math.round(254 * (parseInt(btn.dataset.value) / 100)) }));
        
        const ctSlider = document.getElementById('ct-slider');
        if (ctSlider) {
            ctSlider.oninput = () => document.getElementById('ct-value').textContent = `${miredToKelvin(ctSlider.value)}K`;
            ctSlider.onchange = () => sendCommand(state.selectedTarget, { ct: parseInt(ctSlider.value) });
        }

        const colorPicker = document.getElementById('color-picker');
        if (colorPicker) {
            colorPicker.onchange = (e) => {
                const [r, g, b] = [parseInt(e.target.value.substr(1, 2), 16), parseInt(e.target.value.substr(3, 2), 16), parseInt(e.target.value.substr(5, 2), 16)];
                sendCommand(state.selectedTarget, { xy: rgbToXy(r, g, b) });
            };
        }

        document.getElementById('random-color-btn').onclick = () => sendCommand(state.selectedTarget, { xy: getRandomColorXy() });
        
        document.getElementById('transition-slider').oninput = (e) => document.getElementById('tt-value').textContent = `${(e.target.value / 10).toFixed(1)}s`;
        
        renderFavoriteColors(); 
        document.querySelectorAll('#favorite-colors button').forEach((btn, i) => {
             btn.onclick = () => { if (state.favoriteColors[i]) sendCommand(state.selectedTarget, { xy: state.favoriteColors[i] }); };
             btn.oncontextmenu = async (e) => {
                e.preventDefault();
                if (!state.selectedTarget) return;
                const targetData = state.allData[state.selectedTarget.type + 's'][state.selectedTarget.id];
                const currentData = (state.selectedTarget.type === 'group') ? targetData.action : targetData.state;
                if (currentData.xy) {
                    state.favoriteColors[i] = currentData.xy;
                    await browserAPI.storage.local.set({ hueFavoriteColors: state.favoriteColors });
                    renderControlPanelContainer();
                }
            };
        });
    }
    
    function attachEffectsPanelEventListeners() {
        if(document.getElementById('stop-effect-btn')) {
            document.querySelectorAll('.effect-btn').forEach(btn => btn.onclick = () => startEffect(btn.dataset.effect));
            document.getElementById('stop-effect-btn').onclick = stopEffect;
        }
    }

    function attachSettingsPanelEventListeners() {
        if (document.getElementById('backup-btn')) document.getElementById('backup-btn').onclick = downloadBackup;
        if (document.getElementById('save-config-btn')) document.getElementById('save-config-btn').onclick = saveBridgeConfig;
        if (document.getElementById('refresh-health-btn')) document.getElementById('refresh-health-btn').onclick = refreshHealthReport;
        if (document.getElementById('sync-bridges-btn')) document.getElementById('sync-bridges-btn').onclick = syncAllBridges;
        document.querySelectorAll('.bridge-manage-btn').forEach(button => {
            button.onclick = () => handleBridgeManagementAction(button.dataset.action, button.dataset.ip);
        });
    }
    
    // --- LOGIC ---
    function handleItemSelect(type, id) {
        stopEffect();
        state.selectedTarget = { type, id };
        if (type === 'scene') {
            const scene = state.allData.scenes[id];
            const groupId = scene.group || '0'; 
            apiRequest('PUT', `groups/${groupId}/action`, { scene: id }).then(() => {
                setTimeout(fetchAllData, 500); 
            });
            if (scene.group) state.selectedTarget = { type: 'group', id: scene.group };
        }
        renderActiveTab();
        renderControlPanelContainer();
        renderRightPanel();
    }

    function startEffect(effectName) {
        if (!state.selectedTarget || (state.selectedTarget.type !== 'light' && state.selectedTarget.type !== 'group')) {
            showModal(t('noTarget'), t('controlPanelPlaceholder'));
            return;
        }
        stopEffect();
        state.currentEffect = effectName;
        document.querySelectorAll('.effect-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.effect === effectName));
        
        if (effectName === 'colorloop') sendCommand(state.selectedTarget, { effect: 'colorloop' }, false);
        else if (effectName === 'alert') {
            sendCommand(state.selectedTarget, { alert: 'lselect' }, false);
            setTimeout(() => stopEffect(), 500);
        } else {
            runEffectStep();
        }
    }

    function stopEffect() {
        if (state.effectInterval) {
            clearInterval(state.effectInterval);
            state.effectInterval = null;
        }
        if (state.selectedTarget && state.allData[state.selectedTarget.type + 's']?.[state.selectedTarget.id]?.action?.effect === 'colorloop') {
            sendCommand(state.selectedTarget, { effect: 'none' }, false);
        }
        state.currentEffect = null;
        state.effectStateCounter = 0;
        document.querySelectorAll('.effect-btn.active').forEach(btn => btn.classList.remove('active'));
    }

    function runEffectStep() {
        if (!state.currentEffect || !state.selectedTarget) { stopEffect(); return; }
        
        let params = {};
        const speedSlider = document.getElementById('speed-slider');
        const interval = Math.max(100, 2100 - (speedSlider ? parseInt(speedSlider.value) : 1000));
        const transitionTime = Math.round(interval / 100);

        const palettes = {
            aurora: [[0.17, 0.05], [0.15, 0.25], [0.3, 0.7], [0.4, 0.5]],
            rainbow: [[0.675, 0.322], [0.409, 0.518], [0.167, 0.7], [0.14, 0.08], [0.22, 0.12], [0.45, 0.2]],
            ocean: [[0.15, 0.1], [0.16, 0.2], [0.17, 0.3]],
            autumn: [[0.6, 0.38], [0.55, 0.42], [0.7, 0.29]],
            northern_lights: [[0.15, 0.4], [0.2, 0.6], [0.18, 0.1]],
            rainforest: [[0.25, 0.55], [0.17, 0.7], [0.3, 0.4]],
            relaxation: [[0.25, 0.2], [0.18, 0.15], [0.35, 0.25]],
            sunset: [[0.52, 0.41], [0.65, 0.33], [0.45, 0.25], [0.2, 0.1]],
            neon_city: [[0.51, 0.41], [0.14, 0.8], [0.3, 0.6]],
            energy: [[0.45, 0.47], [0.55, 0.42], [0.17, 0.7]]
        };

        switch(state.currentEffect) {
            case 'candle':
            case 'fireplace':
                const isCandle = state.currentEffect === 'candle';
                params = { on: true, bri: isCandle ? 50 + Math.floor(Math.random() * 100) : 80 + Math.floor(Math.random() * 120), xy: isCandle ? [0.5 + (Math.random()-0.5)*0.1, 0.4 + (Math.random()-0.5)*0.06] : [0.6 + (Math.random()-0.5)*0.1, 0.35 + (Math.random()-0.5)*0.08], transitiontime: transitionTime };
                break;
            case 'thunderstorm':
                if (Math.random() > 0.9) {
                     params = { on: true, bri: 254, xy: [0.3127, 0.3290], transitiontime: 0 };
                     setTimeout(() => sendCommand(state.selectedTarget, { on: true, bri: 20, xy: [0.2, 0.1] }, false), 150);
                } else {
                     params = { on: true, bri: 10 + Math.floor(Math.random() * 20), xy: [0.2, 0.1], transitiontime: transitionTime };
                }
                break;
            case 'starlight':
                if (Math.random() > 0.8) {
                    params = { on: true, bri: 200 + Math.floor(Math.random() * 55), xy: [0.32, 0.33], transitiontime: 0 };
                    setTimeout(() => sendCommand(state.selectedTarget, { bri: 10 }, false), 200);
                } else {
                    params = { on: true, bri: 10, xy: [0.3, 0.3] };
                }
                break;
            case 'tv_flicker':
                params = { on: true, bri: 100 + Math.floor(Math.random() * 100), xy: [0.3 + (Math.random()-0.5)*0.05, 0.32 + (Math.random()-0.5)*0.05], transitiontime: 0 };
                break;
            case 'police':
                params = { on: true, xy: state.effectStateCounter % 2 === 0 ? [0.67, 0.32] : [0.14, 0.08], bri: 254, transitiontime: 0 };
                break;
            case 'disco':
                params = { on: true, xy: [Math.random(), Math.random()], bri: 254, transitiontime: 0 };
                break;
            case 'sunrise':
                const sunrise_palette = [[0.6, 0.35], [0.55, 0.4], [0.45, 0.45], [0.33, 0.33]];
                const sunrise_bri = Math.round(1 + 253 * ((state.effectStateCounter % sunrise_palette.length) / (sunrise_palette.length -1)));
                params = { on: true, xy: sunrise_palette[state.effectStateCounter % sunrise_palette.length], bri: sunrise_bri, transitiontime: transitionTime * 2 };
                break;
            case 'starry_night':
                if (Math.random() > 0.95) {
                     params = { on: true, bri: 254, xy: [0.32, 0.33], transitiontime: 0 };
                    setTimeout(() => sendCommand(state.selectedTarget, { on: true, bri: 20 }, false), 150);
                } else {
                     const starry_palette = [[0.15, 0.08], [0.18, 0.1], [0.22, 0.15]];
                     params = { on: true, bri: 10 + Math.floor(Math.random() * 20), xy: starry_palette[state.effectStateCounter % starry_palette.length], transitiontime: transitionTime * 2 };
                }
                break;
            case 'aurora': case 'rainbow': case 'ocean': case 'autumn': case 'northern_lights': case 'rainforest': case 'relaxation': case 'sunset': case 'neon_city': case 'energy':
                const palette = palettes[state.currentEffect];
                if (palette) params = { on: true, xy: palette[state.effectStateCounter % palette.length], bri: 180 + Math.floor(Math.random() * 75), transitiontime: transitionTime };
                break;
        }
        
        state.effectStateCounter++;
        if (Object.keys(params).length > 0) apiRequest('PUT', (state.selectedTarget.type === 'light' ? `lights/${state.selectedTarget.id}/state` : `groups/${state.selectedTarget.id}/action`), params);
        state.effectInterval = setTimeout(runEffectStep, interval + (Math.random() * 50));
    }

    function startFadeTimer(direction) {
        const targetEl = document.getElementById('timer-target-select');
        if (!targetEl.value) return;
        const [type, id] = targetEl.value.split('-');
        const target = { type, id };
        if (direction === 'in') {
            sendCommand(target, { on: false }, false).then(() => {
                setTimeout(() => sendCommand(target, { on: true, bri: 254, transitiontime: 18000 }), 200);
            });
        } else {
            sendCommand(target, { bri: 1, transitiontime: 18000 }).then(() => {
                setTimeout(() => sendCommand(target, { on: false }), 1800 * 100);
            });
        }
        showModal(t('timerStarted'), t(direction === 'in' ? 'wakeUpTimerStarted' : 'sleepTimerStarted'));
    }

    function summarizeHealthReport(includeTimestamp = false) {
        const entries = getHealthBridgeEntries();
        if (entries.length === 0) return t('noHealthWarnings');
        const totals = entries.reduce((acc, [, bridge]) => {
            acc.offlineBridges += bridge.status === 'offline' ? 1 : 0;
            acc.unreachable += bridge.summary?.unreachableCount || 0;
            acc.lowBattery += bridge.summary?.lowBatteryCount || 0;
            acc.stale += bridge.summary?.staleSensorCount || 0;
            return acc;
        }, { offlineBridges: 0, unreachable: 0, lowBattery: 0, stale: 0 });
        const parts = [
            `${t('bridgeOffline')}: ${totals.offlineBridges}`,
            `${t('unreachable')}: ${totals.unreachable}`,
            `${t('lowBattery')}: ${totals.lowBattery}`,
            `${t('staleSensors')}: ${totals.stale}`,
        ];
        if (includeTimestamp && state.healthReport?.lastChecked) parts.push(`${t('healthLastUpdated')}: ${new Date(state.healthReport.lastChecked).toLocaleString()}`);
        return parts.join(' · ');
    }

    function renderHealthDetailsHtml() {
        const entries = getHealthBridgeEntries();
        if (entries.length === 0) return `<div class="text-sm" style="color: var(--text-secondary);">${t('noHealthWarnings')}</div>`;
        return entries.map(([ip, bridge]) => {
            const details = [];
            if (bridge.status === 'offline') details.push(`<div class="text-sm text-red-400">${t('bridgeOffline')}</div>`);
            if ((bridge.summary?.unreachableCount || 0) > 0) details.push(`<div class="text-sm">${t('unreachable')}: ${(bridge.unreachableLights || []).map(light => light.name).join(', ')}</div>`);
            if ((bridge.summary?.lowBatteryCount || 0) > 0) details.push(`<div class="text-sm">${t('lowBattery')}: ${(bridge.lowBatterySensors || []).map(sensor => `${sensor.name} (${sensor.battery}%)`).join(', ')}</div>`);
            if ((bridge.summary?.staleSensorCount || 0) > 0) details.push(`<div class="text-sm">${t('staleSensors')}: ${(bridge.staleSensors || []).map(sensor => sensor.name).join(', ')}</div>`);
            if (details.length === 0) details.push(`<div class="text-sm" style="color: var(--text-secondary);">${t('noHealthWarnings')}</div>`);
            return `<div class="p-3 rounded-md" style="background-color: var(--bg-soft); border: 1px solid var(--border-color);"><div class="font-semibold mb-1">${bridge.name || ip}</div>${details.join('')}</div>`;
        }).join('');
    }

    async function toggleFavoriteScene(sceneId) {
        state.favoriteSceneIds = isFavoriteScene(sceneId)
            ? state.favoriteSceneIds.filter(id => id !== sceneId)
            : [...state.favoriteSceneIds, sceneId];
        await browserAPI.storage.local.set({ hueFavoriteSceneIds: state.favoriteSceneIds });
        updateAllUIText();
    }

    async function applyFavoriteScene(sceneId) {
        const scene = state.allData.scenes?.[sceneId];
        if (!scene) return;
        const groupId = scene.group || '0';
        await apiRequest('PUT', `groups/${groupId}/action`, { scene: sceneId });
        showModal(t('success'), t('favoriteSceneApplied'));
        setTimeout(fetchAllData, 400);
    }

    function updateScheduleSceneState() {
        const actionSelect = document.getElementById('schedule-action-select');
        const sceneSelect = document.getElementById('schedule-scene-select');
        const scopeSelect = document.getElementById('schedule-bridge-scope');
        if (!actionSelect || !sceneSelect || !scopeSelect) return;
        if (actionSelect.value === 'scene' && scopeSelect.value === 'all') {
            actionSelect.value = 'on';
        }
        sceneSelect.disabled = actionSelect.value !== 'scene' || scopeSelect.value === 'all';
    }

    async function saveScheduleFromForm() {
        const name = document.getElementById('schedule-name-input')?.value?.trim() || t('schedulesPanel');
        const time = document.getElementById('schedule-time-input')?.value || '07:00';
        const bridgeScope = document.getElementById('schedule-bridge-scope')?.value || 'current';
        const targetValue = document.getElementById('schedule-target-select')?.value || 'group-0';
        const action = document.getElementById('schedule-action-select')?.value || 'on';
        const sceneId = document.getElementById('schedule-scene-select')?.value || '';
        const enabled = !!document.getElementById('schedule-enabled-input')?.checked;
        const days = Array.from(document.querySelectorAll('.schedule-day:checked')).map(input => Number(input.value));
        const [type, id] = targetValue.split('-');
        if (!days.length) {
            showModal(t('error'), t('scheduleDays'));
            return;
        }
        if (action === 'scene' && bridgeScope === 'all') {
            showModal(t('error'), t('sceneActionUnavailable'));
            return;
        }
        if (action === 'scene' && !sceneId) {
            showModal(t('error'), t('scheduleScene'));
            return;
        }
        const optionLabel = getDeviceOptions().find(option => option.value === targetValue)?.label || targetValue;
        const selectedScene = (state.allData.scenes || {})[sceneId];
        const schedule = {
            id: state.currentScheduleEditId || crypto.randomUUID(),
            name,
            time,
            days: [...new Set(days)].sort((a, b) => a - b),
            bridgeScope,
            bridgeIp: state.currentBridgeIp,
            target: { type, id },
            targetLabel: optionLabel,
            action,
            sceneId,
            sceneGroupId: selectedScene?.group || '0',
            enabled,
        };
        const hasExisting = state.schedules.some(item => item.id === schedule.id);
        state.schedules = hasExisting
            ? state.schedules.map(item => item.id === schedule.id ? schedule : item)
            : [...state.schedules, schedule];
        state.schedules.sort((a, b) => `${a.time}`.localeCompare(`${b.time}`));
        await browserAPI.storage.local.set({ hueSchedules: state.schedules });
        await browserAPI.runtime.sendMessage({ type: 'processSchedules' }).catch(() => null);
        showModal(t('success'), t('scheduleSaved'));
        renderTimersPanel();
        resetScheduleForm();
    }

    async function toggleSchedule(id, enabled) {
        state.schedules = state.schedules.map(schedule => schedule.id === id ? { ...schedule, enabled } : schedule);
        await browserAPI.storage.local.set({ hueSchedules: state.schedules });
        await browserAPI.runtime.sendMessage({ type: 'processSchedules' }).catch(() => null);
    }

    async function deleteSchedule(id) {
        state.schedules = state.schedules.filter(schedule => schedule.id !== id);
        if (state.currentScheduleEditId === id) state.currentScheduleEditId = null;
        await browserAPI.storage.local.set({ hueSchedules: state.schedules });
        await browserAPI.runtime.sendMessage({ type: 'processSchedules' }).catch(() => null);
        showModal(t('success'), t('scheduleDeleted'));
        renderTimersPanel();
        resetScheduleForm();
    }

    async function executeScheduleObject(schedule) {
        if (!schedule) return;
        if (schedule.bridgeScope === 'all') {
            if (schedule.action === 'scene') return;
            return runAllBridgesCommand({ on: schedule.action === 'on' });
        }
        if (schedule.action === 'scene') {
            const scene = state.allData.scenes?.[schedule.sceneId];
            const groupId = scene?.group || schedule.target?.id || '0';
            return apiRequest('PUT', `groups/${groupId}/action`, { scene: schedule.sceneId });
        }
        return sendCommand(schedule.target, { on: schedule.action === 'on' });
    }

    async function runScheduleNow(id) {
        const schedule = state.schedules.find(item => item.id === id);
        await executeScheduleObject(schedule);
        setTimeout(fetchAllData, 400);
    }

    async function refreshHealthReport() {
        try {
            await browserAPI.runtime.sendMessage({ type: 'runHealthCheck' });
            await loadHealthReport();
            renderSettingsPanel();
        } catch (error) {
            console.error('Health refresh failed', error);
        }
    }

    async function syncAllBridges() {
        const nextBridges = { ...state.bridges };
        await Promise.all(Object.keys(nextBridges).map(async ip => {
            const response = await apiRequestForBridge('GET', 'config', null, ip);
            if (response && !response[0]?.error) nextBridges[ip] = { ...nextBridges[ip], name: response.name || nextBridges[ip].name };
        }));
        state.bridges = nextBridges;
        await browserAPI.storage.local.set({ hueBridges: state.bridges });
        await refreshHealthReport();
        await loadBridges();
        renderSettingsPanel();
    }

    async function handleBridgeManagementAction(action, ip) {
        if (!state.bridges[ip]) return;
        if (action === 'select') {
            await selectBridge(ip);
            renderSettingsPanel();
            return;
        }
        if (action === 'default') {
            state.defaultBridgeIp = ip;
            await browserAPI.storage.local.set({ hueDefaultBridgeIp: ip });
            renderSettingsPanel();
            return;
        }
        if (action === 'rename') {
            showCustomPrompt(`${t('renameLocally')} (${ip})`, async (newName) => {
                if (!newName) return;
                state.bridges[ip] = { ...state.bridges[ip], name: newName.trim() };
                await browserAPI.storage.local.set({ hueBridges: state.bridges });
                await loadBridges();
                renderSettingsPanel();
            }, state.bridges[ip].name || ip);
            return;
        }
        if (action === 'test') {
            const response = await apiRequestForBridge('GET', 'config', null, ip);
            showModal(response && !response[0]?.error ? t('success') : t('error'), response && !response[0]?.error ? `${t('bridgeOnline')}: ${state.bridges[ip].name || ip}` : `${t('bridgeOffline')}: ${state.bridges[ip].name || ip}`);
            return;
        }
        if (action === 'remove') {
            delete state.bridges[ip];
            if (state.currentBridgeIp === ip) {
                state.currentBridgeIp = Object.keys(state.bridges)[0] || null;
                state.currentUsername = state.currentBridgeIp ? state.bridges[state.currentBridgeIp]?.username : null;
            }
            if (state.defaultBridgeIp === ip) state.defaultBridgeIp = Object.keys(state.bridges)[0] || null;
            await browserAPI.storage.local.set({
                hueBridges: state.bridges,
                hueCurrentBridgeIp: state.currentBridgeIp,
                hueDefaultBridgeIp: state.defaultBridgeIp,
            });
            await loadBridges();
            renderSettingsPanel();
        }
    }
    
    async function init() {
        await initLanguages();
        await initThemes();
        await initFontSizeControl();
        await loadBridges();
        await loadFavoriteColors();
        await loadFavoriteScenes();
        await loadSchedules();
        await loadHealthReport();
        await loadMirroringSettings();
        
        ui.addBridgeBtn.onclick = discoverAndPairBridge;
        ui.findLightsBtn.onclick = findNewLights;
        ui.touchlinkBtn.onclick = startTouchlinkScan;
        ui.bridgeSelector.onchange = () => selectBridge(ui.bridgeSelector.value);
        ui.refreshBtn.onclick = fetchAllData;
        ui.allOnBtn.onclick = () => sendCommand({type: 'group', id: '0'}, {on: true});
        ui.allOffBtn.onclick = () => sendCommand({type: 'group', id: '0'}, {on: false});

        ui.tabButtons.addEventListener('click', (e) => {
            const clickedButton = e.target.closest('button');
            if (!clickedButton) return;
            const targetTabName = clickedButton.dataset.tab;
            Array.from(ui.tabContent.children).forEach(child => child.classList.add('hidden'));
            document.getElementById(`${targetTabName}-list`)?.classList.remove('hidden');
            Array.from(ui.tabButtons.querySelectorAll('button')).forEach(btn => btn.classList.remove('active'));
            clickedButton.classList.add('active');
            renderActiveTab();
        });

        ui.rightPanelTabs.addEventListener('click', (e) => {
            const clickedButton = e.target.closest('button');
            if (!clickedButton) return;
            Array.from(ui.rightPanelTabs.querySelectorAll('button')).forEach(btn => btn.classList.remove('active'));
            clickedButton.classList.add('active');
            renderRightPanel();
        });
        
        ui.searchInput.oninput = (e) => {
            const term = e.target.value.toLowerCase();
            document.querySelectorAll('.list-item').forEach(item => {
                item.style.display = item.textContent.toLowerCase().includes(term) ? '' : 'none';
            });
        };
        
        browserAPI.storage.onChanged.addListener((changes, area) => {
            if (area !== 'local') return;
            if (changes.hueFavoriteSceneIds) state.favoriteSceneIds = changes.hueFavoriteSceneIds.newValue || [];
            if (changes.hueSchedules) state.schedules = changes.hueSchedules.newValue || [];
            if (changes.hueHealthReport) state.healthReport = changes.hueHealthReport.newValue || null;
            if (changes.mirroringSettings) state.mirroringSettings = changes.mirroringSettings.newValue || null;
            updateAllUIText();
        });

        document.addEventListener('click', () => ui.contextMenu.style.display = 'none');
        updateAllUIText();
    }
    
    async function initLanguages() {
        const languages = { en: 'English', sv: 'Svenska' };
        for (const code in languages) {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = languages[code];
            ui.languageSelector.appendChild(option);
        }
        const data = await browserAPI.storage.local.get('hueLanguage');
        state.language = data.hueLanguage || 'sv';
        ui.languageSelector.value = state.language;
        ui.languageSelector.onchange = (e) => {
            state.language = e.target.value;
            browserAPI.storage.local.set({ hueLanguage: state.language });
            updateAllUIText();
        };
    }

    async function initThemes() {
        const themes = {dark: 'Mörkt', light: 'Ljust', dracula: 'Dracula', matrix: 'Matrix', synthwave: 'Synthwave'};
        Object.entries(themes).forEach(([value, text]) => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = text;
            ui.themeSelector.appendChild(option);
        });
        const data = await browserAPI.storage.local.get('hueTheme');
        const savedTheme = data.hueTheme || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        ui.themeSelector.value = savedTheme;
        ui.themeSelector.onchange = (e) => {
            document.documentElement.setAttribute('data-theme', e.target.value);
            browserAPI.storage.local.set({ hueTheme: e.target.value });
        };
    }

    async function initFontSizeControl() {
        const updateFontSize = (size) => {
            document.documentElement.style.fontSize = `${size}px`;
            ui.fontSizeValue.textContent = `${size}px`;
            ui.fontSizeSlider.value = size;
            browserAPI.storage.local.set({ hueFontSize: size });
        };
        ui.fontSizeSlider.addEventListener('input', (e) => updateFontSize(e.target.value));
        const data = await browserAPI.storage.local.get('hueFontSize');
        const savedSize = data.hueFontSize || '13';
        updateFontSize(savedSize);
    }

    async function loadBridges() {
        const data = await browserAPI.storage.local.get(['hueBridges', 'hueCurrentBridgeIp', 'hueDefaultBridgeIp']);
        state.bridges = data.hueBridges || {};
        state.defaultBridgeIp = data.hueDefaultBridgeIp || Object.keys(state.bridges)[0] || null;
        ui.bridgeSelector.innerHTML = '';
        if (Object.keys(state.bridges).length === 0) {
            ui.bridgeSelector.innerHTML = '<option>Ingen brygga tillagd</option>';
            renderActiveTab();
            return;
        }
        for (const ip in state.bridges) {
            const option = document.createElement('option');
            option.value = ip;
            option.textContent = state.bridges[ip].name || ip;
            ui.bridgeSelector.appendChild(option);
        }
        const preferredIp = data.hueCurrentBridgeIp && state.bridges[data.hueCurrentBridgeIp]
            ? data.hueCurrentBridgeIp
            : (state.defaultBridgeIp && state.bridges[state.defaultBridgeIp] ? state.defaultBridgeIp : Object.keys(state.bridges)[0]);
        selectBridge(preferredIp, false);
    }

    async function loadFavoriteColors() {
        const data = await browserAPI.storage.local.get('hueFavoriteColors');
        state.favoriteColors = data.hueFavoriteColors || Array(5).fill(null);
    }

    async function loadFavoriteScenes() {
        const data = await browserAPI.storage.local.get('hueFavoriteSceneIds');
        state.favoriteSceneIds = data.hueFavoriteSceneIds || [];
    }

    async function loadSchedules() {
        const data = await browserAPI.storage.local.get('hueSchedules');
        state.schedules = data.hueSchedules || [];
    }

    async function loadHealthReport() {
        const data = await browserAPI.storage.local.get('hueHealthReport');
        state.healthReport = data.hueHealthReport || null;
    }

    async function loadMirroringSettings() {
        const data = await browserAPI.storage.local.get('mirroringSettings');
        state.mirroringSettings = data.mirroringSettings || null;
    }

    async function selectBridge(ip, persist = true) {
        if (state.bridges[ip]) {
            state.currentBridgeIp = ip;
            state.currentUsername = state.bridges[ip].username;
            ui.bridgeSelector.value = ip;
            if (persist) await browserAPI.storage.local.set({ hueCurrentBridgeIp: ip });
            fetchAllData();
        }
    }

    async function fetchAllData() {
        if (!state.currentBridgeIp || !state.currentUsername) return;
        const data = await apiRequest('GET', '');
        if (data && !data[0]?.error) {
            state.allData = data;
            updateAllUIText();
        }
    }

    async function discoverAndPairBridge() {
        showModal(t('addBridgeTitle'), t('searchingForBridges'));
        try {
            const response = await fetch('https://discovery.meethue.com/');
            const discovered = await response.json();
            if (discovered.length > 0) {
                promptForPairing(discovered[0].internalipaddress);
            } else {
                showCustomPrompt(t('noBridgeFound'), (ip) => { if (ip) promptForPairing(ip); });
            }
        } catch (e) {
             showCustomPrompt(t('noBridgeFound'), (ip) => { if (ip) promptForPairing(ip); });
        }
    }
    
    function promptForPairing(ip) {
         showModal(t('bridgeFound'), t('pressLinkButton', ip), [
            { label: t('connect'), action: () => pairWithBridge(ip) },
            { label: t('cancel'), action: closeModal }
        ]);
    }

    async function pairWithBridge(ip) {
        closeModal();
        showModal(t('connecting'), '...');
        state.currentBridgeIp = ip;
        const data = await apiRequest('POST', '', { "devicetype": "hue_firefox_extension#popup" }, ip);
        if (data[0] && data[0].success) {
            state.currentUsername = data[0].success.username;
            const configData = await apiRequest('GET', 'config');
            const bridgeName = configData.name;
            state.bridges[ip] = { username: state.currentUsername, name: bridgeName };
            if (!state.defaultBridgeIp) state.defaultBridgeIp = ip;
            await browserAPI.storage.local.set({ hueBridges: state.bridges, hueCurrentBridgeIp: ip, hueDefaultBridgeIp: state.defaultBridgeIp });
            await loadBridges();
            selectBridge(ip);
            showModal(t('success'), t('connectedToBridge', bridgeName));
        } else if (data[0]?.error?.type === 101) {
            showModal(t('error'), t('linkButtonNotPressed'));
        } else {
            showModal(t('error'), t('unknownError', JSON.stringify(data)));
        }
    }

    function showModal(title, content, buttons = [{ label: t('ok'), action: closeModal }]) {
        ui.modalTitle.textContent = title;
        ui.modalContent.innerHTML = '';
        if (typeof content === 'string') ui.modalContent.innerHTML = content.replace(/\n/g, '<br>');
        else ui.modalContent.appendChild(content);
        ui.modalButtons.innerHTML = '';
        buttons.forEach(btnInfo => {
            const button = document.createElement('button');
            button.textContent = btnInfo.label;
            button.className = `font-semibold py-2 px-4 rounded-md text-sm ${btnInfo.class || 'btn-primary text-white'}`;
            button.onclick = btnInfo.action;
            ui.modalButtons.appendChild(button);
        });
        ui.modal.classList.remove('hidden');
    }

    function closeModal() { ui.modal.classList.add('hidden'); }

    function showCustomPrompt(text, callback, defaultValue = '') {
        const content = document.createElement('div');
        content.innerHTML = `<p class="mb-2">${text}</p>`;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = defaultValue;
        input.className = 'w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2';
        input.style.cssText = 'background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);';
        content.appendChild(input);
        showModal(t('inputRequired'), content, [
            { label: t('ok'), action: () => { closeModal(); callback(input.value); } },
            { label: t('cancel'), action: closeModal, class: 'btn-secondary' }
        ]);
        input.focus();
        input.select();
    }
    
    function renderFavoriteColors() {
        const container = document.getElementById('favorite-colors');
        if (!container) return;
        container.innerHTML = '';
        state.favoriteColors.forEach(color => {
            const rgb = color ? xyToRgb(color[0], color[1]) : [74, 85, 104];
            const button = document.createElement('button');
            button.className = 'w-1/5 h-10 rounded-lg';
            button.style.backgroundColor = `rgb(${rgb.join(',')})`;
            container.appendChild(button);
        });
    }

    function showContextMenu(x, y, type, id) {
        const menu = ui.contextMenu;
        menu.innerHTML = '';
        let items = [];
        if (type === 'group' && id === '0') return;
        if (type === 'light' || type === 'sensor' || type === 'bridge') items.push({ label: t('showInfo'), action: () => showItemInfo(type, id) });
        if (type === 'light' || type === 'group' || type === 'scene') items.push({ label: t('rename'), action: () => renameItem(type, id) });
        if (type === 'light') items.push({ label: t('identify'), action: () => apiRequest('PUT', `lights/${id}/state`, { alert: 'select' }) });
        if (type === 'group') items.push({ label: t('saveAsScene'), action: () => saveGroupAsScene(id) });
        if (type === 'scene') {
            items.push({ label: isFavoriteScene(id) ? t('removeFromFavorites') : t('addToFavorites'), action: () => toggleFavoriteScene(id) });
            items.push({ label: t('duplicateScene'), action: () => duplicateScene(id) });
            items.push({ label: t('copyToGroup'), action: () => copySceneToGroup(id) });
        }
        if (type === 'group' || type === 'scene') items.push({ label: t('delete'), action: () => deleteItem(type, id), class: 'context-menu-item-delete' });
        if (items.length === 0) return;
        items.forEach(item => {
            const btn = document.createElement('button');
            btn.className = `context-menu-item ${item.class || ''}`;
            btn.textContent = item.label;
            btn.onclick = () => { item.action(); menu.style.display = 'none'; };
            menu.appendChild(btn);
        });
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
        menu.style.display = 'block';
    }
    
    function showItemInfo(type, id) {
        const itemData = (type === 'bridge') ? state.allData.config : state.allData[`${type}s`][id];
        const itemName = (type === 'bridge') ? itemData.name : itemData.name;
        const content = document.createElement('pre');
        content.style.cssText = 'white-space: pre-wrap; word-break: break-all; font-family: monospace; font-size: 12px;';
        content.textContent = JSON.stringify(itemData, null, 2);
        showModal(`${t('deviceInfo')}: ${itemName}`, content);
    }

    async function findNewLights() {
        if (!state.currentBridgeIp) return;
        showModal(t('findNewLights'), t('searchingForLights'));
        await apiRequest('POST', 'lights');
        setTimeout(async () => {
            await fetchAllData();
            closeModal();
            showModal(t('searchComplete'), t('lightListUpdated'));
        }, 45000);
    }

    async function startTouchlinkScan() {
        if (!state.currentBridgeIp) return;
        showModal(t('touchlink'), t('touchlinkInstructions'), [
            { label: t('startScan'), action: async () => {
                showModal(t('scanning'), '...');
                await apiRequest('PUT', 'config', { touchlink: true });
                setTimeout(() => { closeModal(); showModal(t('scanComplete'), t('touchlinkScanComplete')); fetchAllData(); }, 30000);
            }, class: 'btn-positive text-white'},
            { label: t('cancel'), action: closeModal, class: 'btn-secondary' }
        ]);
    }

    async function renameItem(type, id) {
        const currentName = state.allData[type + 's'][id].name;
        showCustomPrompt(`${t('rename')} "${currentName}":`, async (newName) => {
            if (newName && newName !== currentName) {
                await apiRequest('PUT', `${type}s/${id}`, { name: newName });
                fetchAllData();
            }
        }, currentName);
    }

    async function deleteItem(type, id) {
        const itemName = state.allData[type + 's'][id].name;
        showModal(t('confirmDeletion'), t('areYouSureDelete', t(type), itemName), [
            { label: t('delete'), action: async () => {
                await apiRequest('DELETE', `${type}s/${id}`);
                closeModal();
                if (state.selectedTarget?.id === id) state.selectedTarget = null;
                fetchAllData();
            }, class: 'btn-negative text-white'},
            { label: t('cancel'), action: closeModal, class: 'btn-secondary' }
        ]);
    }

    async function promptForNewGroup() {
        const lights = state.allData.lights || {};
        if (Object.keys(lights).length === 0) { showModal(t('error'), t('noLightsForGroup')); return; }
        const content = document.createElement('div');
        content.innerHTML = `<input type="text" id="new-group-name-input" placeholder="${t('newGroupName')}" class="w-full px-3 py-2 rounded-md mb-4" style="background-color: var(--bg-tertiary); color: var(--text-main);">`;
        const lightListDiv = document.createElement('div');
        lightListDiv.className = 'space-y-2 max-h-64 overflow-y-auto';
        Object.entries(lights).sort((a,b) => a[1].name.localeCompare(b[1].name)).forEach(([id, light]) => {
            lightListDiv.innerHTML += `<label class="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-700"><input type="checkbox" value="${id}" class="form-checkbox h-5 w-5 rounded"><span>${light.name}</span></label>`;
        });
        content.appendChild(lightListDiv);
        showModal(t('createNewGroup'), content, [
            { label: t('create'), action: async () => {
                const name = content.querySelector('#new-group-name-input').value.trim();
                const selectedLights = Array.from(lightListDiv.querySelectorAll('input:checked')).map(cb => cb.value);
                if (name && selectedLights.length > 0) {
                    await apiRequest('POST', 'groups', { name, lights: selectedLights, type: 'Room' });
                    closeModal();
                    fetchAllData();
                } else {
                    showModal(t('error'), t('provideNameAndLights'));
                }
            }},
            { label: t('cancel'), action: closeModal, class: 'btn-secondary' }
        ]);
    }
    
    async function saveGroupAsScene(groupId) {
        const groupName = state.allData.groups[groupId]?.name || 'aktuella tillstånd';
        showCustomPrompt(t('enterSceneName', groupName), async (sceneName) => {
            if (sceneName) {
                await apiRequest('POST', 'scenes', { name: sceneName, group: groupId, type: 'GroupScene', recycle: false });
                fetchAllData();
            }
        });
    }

    async function duplicateScene(id) {
        const scene = state.allData.scenes[id];
        showCustomPrompt(t('enterSceneCopyName', scene.name), async (newName) => {
            if (newName) {
                await apiRequest('POST', 'scenes', { name: newName, group: scene.group, lights: scene.lights, type: scene.type });
                fetchAllData();
            }
        }, `${scene.name} (kopia)`);
    }

    async function copySceneToGroup(sceneId) {
        const originalScene = await apiRequest('GET', `scenes/${sceneId}`);
        if (!originalScene || !originalScene.lightstates) return;

        const content = document.createElement('div');
        content.innerHTML = `<p class="mb-2">${t('selectTargetGroup')}</p>`;
        const select = document.createElement('select');
        select.className = 'w-full px-3 py-2 rounded-md';
        select.style.cssText = 'background-color: var(--bg-tertiary); color: var(--text-main); border: 1px solid var(--border-color);';
        
        Object.entries(state.allData.groups).forEach(([id, group]) => {
            if (id !== originalScene.group && group.type !== 'Entertainment') {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = group.name;
                select.appendChild(option);
            }
        });
        content.appendChild(select);

        showModal(t('copyScene'), content, [
            { label: t('copy'), action: async () => {
                const targetGroupId = select.value;
                if (!targetGroupId) return;
                
                const newSceneData = {
                    name: originalScene.name,
                    type: 'GroupScene',
                    group: targetGroupId,
                    recycle: false,
                };

                const createResponse = await apiRequest('POST', 'scenes', newSceneData);
                if (createResponse && createResponse[0].success) {
                    const newSceneId = createResponse[0].success.id;
                    const targetGroupLights = state.allData.groups[targetGroupId].lights;
                    const originalLightStates = Object.values(originalScene.lightstates);

                    if (originalLightStates.length > 0) {
                        for (let i = 0; i < targetGroupLights.length; i++) {
                            const targetLightId = targetGroupLights[i];
                            const stateToApply = originalLightStates[i % originalLightStates.length];
                            await apiRequest('PUT', `scenes/${newSceneId}/lightstates/${targetLightId}`, stateToApply);
                        }
                    }
                    closeModal();
                    fetchAllData();
                }
            }},
            { label: t('cancel'), action: closeModal, class: 'btn-secondary' }
        ]);
    }

    async function downloadBackup() {
        const data = await apiRequest('GET', '');
        if (data) {
            const jsonData = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const date = new Date().toISOString().slice(0, 10);
            a.download = `hue_backup_${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }

    async function saveBridgeConfig() {
        const newName = document.getElementById('config-bridge-name').value;
        const newTimezone = document.getElementById('config-timezone').value;
        const result = await apiRequest('PUT', 'config', { name: newName, timezone: newTimezone });
        if (result && result[0]?.success) {
            if (state.currentBridgeIp && state.bridges[state.currentBridgeIp]) {
                state.bridges[state.currentBridgeIp] = { ...state.bridges[state.currentBridgeIp], name: newName };
                await browserAPI.storage.local.set({ hueBridges: state.bridges });
            }
            showModal(t('success'), t('settingsSaved'));
            fetchAllData();
        } else {
            showModal(t('error'), t('settingsSaveError'));
        }
    }

    init();
});

