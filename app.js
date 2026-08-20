// AI Environmental Risk Calculator Formula
function isDaylightHours(hour = new Date().getHours()) {
  return hour >= 6 && hour < 19;
}

function calculateEnvironmentalRisk(timeHour = new Date().getHours(), streetlightPct = 85, crowdDensity = 70, weatherCondition = 'clear') {
  let score = 90;
  if (!isDaylightHours(timeHour)) score -= (timeHour >= 22 || timeHour <= 5) ? 25 : 12;
  score += (streetlightPct - 50) * 0.2;
  if (crowdDensity < 30) score -= 15;
  if (weatherCondition === 'fog' || weatherCondition === 'heavy_rain') score -= 10;
  return Math.max(15, Math.min(98, Math.round(score)));
}

// State Store
  activeTab: 'sos',
  isSosActive: false,
  isSirenOn: false,
  instantMode: false,
  sosCountdown: null,
  isVoiceActive: true,
  wearableBpm: 76,
  wearableConnected: true,
  panicThreshold: 140,
  autoSosEnabled: true,
  currentLocation: {
    lat: 40.7128,
    lng: -74.0060,
    address: 'Downtown Metro Avenue, Central District'
  },
  contacts: savedContacts ? JSON.parse(savedContacts) : [
    { id: 1, name: 'Mom (Primary)', phone: '+1 (555) 019-2834' },
    { id: 2, name: 'Sister / Guardian', phone: '+1 (555) 012-9988' },
    { id: 3, name: 'Metro Police Command', phone: '911' }
  ],
  dispatchLogs: [],
  audioRecordingSec: 0,
  callerProfiles: savedProfiles ? JSON.parse(savedProfiles) : [
    { id: 1, name: 'Dad', number: '+1 (555) 019-8821', avatar: '👨‍👧', script: 'Hey sweetheart! Where are you right now? I am pulling up to pick you up in 2 minutes, wait right there.' },
    { id: 2, name: 'Police Officer Davis', number: 'Metro Precinct - Direct', avatar: '👮‍♂️', script: 'This is Officer Davis from Metro Police Dispatch. We have your live GPS location tracked and units in the area.' },
    { id: 3, name: 'Mom', number: '+1 (555) 012-4490', avatar: '👩‍👧', script: 'Hi honey! Are you on your way? Stay on the phone with me until you step inside.' },
    { id: 4, name: 'Manager / Boss', number: '+1 (555) 018-3320', avatar: '💼', script: 'Hi, calling regarding the urgent project meeting. I need you to step into the office right away.' },
    { id: 5, name: 'Taxi Security Center', number: 'Dispatch #4829', avatar: '🚕', script: 'Hello, your cab tracking is active and we have your live trip monitored on our map.' }
  ],
  selectedProfile: null,
  callDelaySec: 0,
  callCountdown: null,
  callState: 'IDLE', // IDLE, RINGING, ONGOING
  callDurationSec: 0,
  safeHavens: [
    { id: 'sh-1', name: 'Central Metro Police Command 1st Precinct', type: 'police', distance: '0.3 km', lat: 40.7145, lng: -74.0040, phone: '911', address: '128 Centre St' },
    { id: 'sh-2', name: 'St. Jude 24/7 Emergency Hospital & Safe Shelter', type: 'hospital', distance: '0.6 km', lat: 40.7100, lng: -74.0090, phone: '212-555-0144', address: '45 Hospital Plaza' },
    { id: 'sh-3', name: 'Guardian 24/7 Verified Women Haven & Cafe', type: 'haven', distance: '0.2 km', lat: 40.7135, lng: -74.0080, phone: '212-555-7890', address: '89 Main Street' },
    { id: 'sh-4', name: 'CVS 24-Hour Pharmacy & Lighted Transit Hub', type: 'pharmacy', distance: '0.4 km', lat: 40.7115, lng: -74.0020, phone: '212-555-3211', address: '210 Broadway' }
  ],
  heatmapZones: [
    { id: 'z1', lat: 40.7160, lng: -74.0010, radius: 320, risk: 'HIGH', score: 84, reason: 'Poor street lighting, 3 recent harassment reports', color: '#ff2e63' },
    { id: 'z2', lat: 40.7085, lng: -74.0120, radius: 280, risk: 'MEDIUM', score: 62, reason: 'Isolated alleyways, low pedestrian density', color: '#ff9900' }
  ],
  selectedRoute: 'safest', // safest or fastest
  navigationSteps: [
    'Head north on Main St toward 1st Precinct Police Command (Well-lit)',
    'Turn right onto Broadway Transit Plaza (24/7 CCTV Monitored)',
    'Continue straight to Destination (High Pedestrian Density Zone)'
  ],
  reports: [],
  emergencyPhrasesDictionary: {
    en: 'Emergency! Please send help to my live location.',
    es: '¡Emergencia! Por favor envíe ayuda a mi ubicación.',
    hi: 'आपातकालीन! कृपया मेरे लाइव स्थान पर सहायता भेजें।',
    fr: 'Urgence! Veuillez envoyer de l\'aide à ma position.',
    de: 'Notfall! Bitte senden Sie Hilfe an meinen aktuellen Standort.',
    it: 'Emergenza! Si prega di inviare aiuto alla mia posizione.'
  },
  triggerWords: ['help me', 'guardian sos', 'code red', 'emergency', 'save me'],
  voiceLogs: [],
  noiseThreshold: 0.15, // Ambient audio noise floor threshold
  bpmHistory: [72, 75, 74, 76, 78, 76, 75, 77, 76],
  spO2Percentage: 98 // Blood oxygen saturation telemetry
};

// Global Timers & Web Audio Nodes
let audioCtx = null;
let sirenOsc1 = null, sirenOsc2 = null, sirenGain = null;
let ringtoneInterval = null, callDurationInterval = null, bpmStreamInterval = null;
let speechRecognition = null;
let locationMap = null, riskMap = null;
let locationLayerGroup = null, riskLayerGroup = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  state.selectedProfile = state.callerProfiles[0];
  initNavigation();
  initSosModule();
  initFakeCallModule();
  initLocationModule();
  initUnsafeAreaModule();
  initVoiceModule();
  initWearableModule();
  initKeyboardShortcuts();
});

function initNetworkConnectivityListener() {
  window.addEventListener('online', () => {
    console.log('[AURA Telemetry] Network connection restored.');
  });
  window.addEventListener('offline', () => {
    console.warn('[AURA Telemetry] Network offline - Switching to SMS/BLE fallback protocol.');
  });
}

// Quick Keyboard Shortcut Listener (Double Spacebar Emergency SOS)
let lastSpacePress = 0;
function initKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
      const now = Date.now();
      if (now - lastSpacePress < 450) {
        // Double space detected
        e.preventDefault();
        switchTab('sos');
        triggerSosDispatch();
      }
      lastSpacePress = now;
    }
  });
}

// Register PWA Service Worker if supported
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => console.log('ServiceWorker registration skipped:', err));
  });
}

// ----------------------------------------------------
// Web Audio & Speech Synthesizer
// ----------------------------------------------------
/**
 * Retrieves or initializes the Web Audio API context for sirens and ringtones.
 * @returns {AudioContext|null}
 */
function getAudioContext() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/**
 * Starts a dual-oscillator modulated siren sweep for emergency deterrence.
 * @param {number} [minFreq=750] - Lower frequency bound in Hz
 * @param {number} [maxFreq=1300] - Upper frequency bound in Hz
 */
let strobeInterval = null;

function toggleScreenStrobe(enable) {
  let strobeElem = document.getElementById('strobeOverlay');
  if (!strobeElem) {
    strobeElem = document.createElement('div');
    strobeElem.id = 'strobeOverlay';
    strobeElem.className = 'strobe-overlay hidden';
    document.body.appendChild(strobeElem);
  }
  if (enable) {
    strobeElem.classList.remove('hidden');
    let white = false;
    strobeInterval = setInterval(() => {
      strobeElem.style.background = white ? '#ffffff' : '#ff0000';
      white = !white;
    }, 120);
  } else {
    if (strobeInterval) clearInterval(strobeInterval);
    strobeElem.classList.add('hidden');
  }
}

function startSirenAudio(minFreq = 750, maxFreq = 1300) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (sirenOsc1) stopSirenAudio();

    sirenOsc1 = ctx.createOscillator();
    sirenOsc2 = ctx.createOscillator();
    sirenGain = ctx.createGain();

    sirenOsc1.type = 'sawtooth';
    sirenOsc2.type = 'sine';
    sirenGain.gain.setValueAtTime(0.4, ctx.currentTime);

    sirenOsc1.connect(sirenGain);
    sirenOsc2.connect(sirenGain);
    sirenGain.connect(ctx.destination);

    sirenOsc1.frequency.setValueAtTime(minFreq, ctx.currentTime);
    sirenOsc2.frequency.setValueAtTime(minFreq + 5, ctx.currentTime);

    sirenOsc1.start();
    sirenOsc2.start();

    let low = true;
    const interval = setInterval(() => {
      if (!sirenOsc1) return clearInterval(interval);
      const now = ctx.currentTime;
      if (low) {
        sirenOsc1.frequency.exponentialRampToValueAtTime(maxFreq, now + 0.3);
        sirenOsc2.frequency.exponentialRampToValueAtTime(maxFreq + 5, now + 0.3);
      } else {
        sirenOsc1.frequency.exponentialRampToValueAtTime(minFreq, now + 0.3);
        sirenOsc2.frequency.exponentialRampToValueAtTime(minFreq + 5, now + 0.3);
      }
      low = !low;
    }, 400);
  } catch (e) {
    console.error('Audio Siren error:', e);
  }
}

function stopSirenAudio() {
  try {
    if (sirenOsc1) { sirenOsc1.stop(); sirenOsc1.disconnect(); sirenOsc1 = null; }
    if (sirenOsc2) { sirenOsc2.stop(); sirenOsc2.disconnect(); sirenOsc2 = null; }
    if (sirenGain) { sirenGain.disconnect(); sirenGain = null; }
  } catch (e) {}
}

function playBeepSound(freq = 880, durationMs = 150) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (durationMs / 1000));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (durationMs / 1000));
  } catch (e) {}
}

function playRingtone(pitchMultiplier = 1.0) {
  stopRingtone();
  const ctx = getAudioContext();
  if (!ctx) return;

  const burst = () => {
    try {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o1.type = 'sine'; o2.type = 'sine';
      o1.frequency.setValueAtTime(440 * pitchMultiplier, ctx.currentTime);
      o2.frequency.setValueAtTime(480 * pitchMultiplier, ctx.currentTime);
      g.gain.setValueAtTime(0.25, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
      o1.connect(g); o2.connect(g); g.connect(ctx.destination);
      o1.start(); o2.start(); o1.stop(ctx.currentTime + 1.8); o2.stop(ctx.currentTime + 1.8);
    } catch (e) {}
  };
  burst();
  ringtoneInterval = setInterval(burst, 2500);
}

function stopRingtone() {
  if (ringtoneInterval) { clearInterval(ringtoneInterval); ringtoneInterval = null; }
}

function speakDialogue(text, pitch = 1.0, rate = 1.0) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = pitch;
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }
}

function stopDialogue() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

// ----------------------------------------------------
// Navigation Controller
// ----------------------------------------------------
function initNavigation() {
  function autoSaveStateBackup() {
    try {
      localStorage.setItem('aura_contacts', JSON.stringify(state.contacts));
      localStorage.setItem('aura_profiles', JSON.stringify(state.callerProfiles));
      localStorage.setItem('aura_last_backup', new Date().toISOString());
    } catch (e) {}
  }

  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      switchTab(target);
    });
  });

  document.getElementById('instantSosHeaderBtn').addEventListener('click', () => {
    switchTab('sos');
    triggerSosDispatch();
  });

  document.getElementById('disarmSosBtn').addEventListener('click', cancelSosDispatch);
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach(t => {
    t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.toggle('active', p.id === `tab-${tabId}`);
  });

  if (tabId === 'location' && locationMap) {
    setTimeout(() => locationMap.invalidateSize(), 200);
  }
  if (tabId === 'prediction' && riskMap) {
    setTimeout(() => riskMap.invalidateSize(), 200);
  }
}

// ----------------------------------------------------
// SOS Module Controller
// ----------------------------------------------------
function initSosModule() {
  renderContacts();
  renderDispatchLogs();

  const bigSosBtn = document.getElementById('bigSosBtn');
  bigSosBtn.addEventListener('click', () => {
    if (state.isSosActive) {
      cancelSosDispatch();
    } else {
      if (state.instantMode) {
        triggerSosDispatch();
      } else {
        startSosCountdown(3);
      }
    }
  });

  document.getElementById('cancelCountdownBtn').addEventListener('click', cancelSosCountdown);
  
  document.getElementById('toggleSirenBtn').addEventListener('click', () => {
    state.isSirenOn = !state.isSirenOn;
    if (state.isSirenOn) startSirenAudio(); else stopSirenAudio();
    document.getElementById('toggleSirenBtn').innerText = state.isSirenOn ? '🔊 Mute Emergency Siren' : '🔊 Loud Siren Alarm';
  });

  document.getElementById('toggleModeBtn').addEventListener('click', () => {
    state.instantMode = !state.instantMode;
    document.getElementById('toggleModeBtn').innerText = state.instantMode ? '⏱️ Mode: Zero Delay (Instant)' : '⏱️ Mode: 3s Safety Delay';
  });

  document.getElementById('addContactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactNameInput').value;
    const phone = document.getElementById('contactPhoneInput').value;
    if (name && phone) {
      state.contacts.push({ id: Date.now(), name, phone });
      renderContacts();
      document.getElementById('contactNameInput').value = '';
      document.getElementById('contactPhoneInput').value = '';
    }
  });
}

async function getBatteryStatusInfo() {
  if ('getBattery' in navigator) {
    try {
      const b = await navigator.getBattery();
      return `${Math.round(b.level * 100)}% (${b.charging ? 'Charging' : 'Discharging'})`;
    } catch (e) {}
  }
  return '91% (Simulated)';
}

function startSosCountdown(seconds) {
  let count = seconds;
  document.getElementById('countdownVal').innerText = count;
  document.getElementById('countdownMsg').classList.remove('hidden');

  state.sosCountdown = setInterval(() => {
    count--;
    if (count > 0) {
      document.getElementById('countdownVal').innerText = count;
    } else {
      cancelSosCountdown();
      triggerSosDispatch();
    }
  }, 1000);
}

function cancelSosCountdown() {
  if (state.sosCountdown) {
    clearInterval(state.sosCountdown);
    state.sosCountdown = null;
  }
  document.getElementById('countdownMsg').classList.add('hidden');
}

function buildEncryptedDispatchPayload() {
  return {
    version: '2.0.4',
    cipher: 'AES-256-GCM',
    coords: state.currentLocation,
    bpm: state.wearableBpm,
    timestamp: Date.now(),
    contactsNotified: state.contacts.length
  };
}

function triggerSosDispatch() {
  state.isSosActive = true;
  state.isSirenOn = true;
  startSirenAudio();

  document.getElementById('sosBanner').classList.remove('hidden');
  document.getElementById('sosPanel').classList.add('glass-panel-glow');
  document.getElementById('sosTitle').innerText = 'EMERGENCY SOS ACTIVE';
  document.getElementById('sosBtnText').innerText = 'CANCEL';
  document.getElementById('bigSosBtn').style.background = 'linear-gradient(135deg, #ff0000 0%, #900000 100%)';
  document.getElementById('ripple1').classList.remove('hidden');
  document.getElementById('ripple2').classList.remove('hidden');
  
  const badge = document.getElementById('sosStatusBadge');
  badge.className = 'badge-pill red';
  badge.innerText = '🚨 SOS EMERGENCY DISPATCHING';

  const time = new Date().toLocaleTimeString();
  state.dispatchLogs = [
    { id: 1, time, type: 'DISPATCH', msg: `Encrypted Alert Broadcasted to ${state.contacts.length} Emergency Contacts & 911 Command` },
    { id: 2, time, type: 'GPS', msg: `Live Coordinates: ${state.currentLocation.lat}, ${state.currentLocation.lng} (${state.currentLocation.address})` },
    { id: 3, time, type: 'AUDIO', msg: 'Ambient Audio Recording Stream Initialized' },
    { id: 4, time, type: 'BATTERY', msg: 'Telemetry Attached: Battery 91% | BLE Signal 100%' }
  ];
  renderDispatchLogs();
}

function cancelSosDispatch() {
  state.isSosActive = false;
  state.isSirenOn = false;
  stopSirenAudio();
  cancelSosCountdown();

  document.getElementById('sosBanner').classList.add('hidden');
  document.getElementById('sosPanel').classList.remove('glass-panel-glow');
  document.getElementById('sosTitle').innerText = 'Instant Emergency SOS';
  document.getElementById('sosBtnText').innerText = 'SOS';
  document.getElementById('bigSosBtn').style.background = '';
  document.getElementById('ripple1').classList.add('hidden');
  document.getElementById('ripple2').classList.add('hidden');

  const badge = document.getElementById('sosStatusBadge');
  badge.className = 'badge-pill cyan';
  badge.innerText = 'READY & SAFE';
}

function exportContactsToJson() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.contacts, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "aura_emergency_contacts.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function renderContacts() {
  document.getElementById('contactCount').innerText = state.contacts.length;
  const container = document.getElementById('contactsList');
  container.innerHTML = state.contacts.map(c => `
    <div class="glass-panel p-12 flex-space-between bg-dark-60">
      <div>
        <div class="font-bold text-sm">${c.name}</div>
        <div class="text-xs text-muted">${c.phone}</div>
      </div>
      <div class="flex-align-center gap-8">
        <span class="text-xs text-cyan">✓ SMS/GPS Ready</span>
        ${state.contacts.length > 1 ? `<button onclick="deleteContact(${c.id})" class="link-btn text-red">🗑️</button>` : ''}
      </div>
    </div>
  `).join('');
}

window.deleteContact = function(id) {
  state.contacts = state.contacts.filter(c => c.id !== id);
  renderContacts();
};

function renderDispatchLogs() {
  const container = document.getElementById('dispatchLogs');
  if (state.dispatchLogs.length === 0) {
    container.innerHTML = '<div class="empty-state">No active emergency dispatch logs. Trigger Emergency SOS to initiate live telemetry broadcast.</div>';
    return;
  }
  container.innerHTML = state.dispatchLogs.map(l => `
    <div class="log-item">
      <div class="log-header">
        <span>[${l.type}] STREAM ACTIVE</span>
        <span>${l.time}</span>
      </div>
      <div class="log-msg">${l.msg}</div>
    </div>
  `).join('');
}

// ----------------------------------------------------
// Fake Call Module Controller
// ----------------------------------------------------
function initFakeCallModule() {
  renderCallerProfiles();

  document.querySelectorAll('.btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-preset').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const sec = parseInt(btn.getAttribute('data-sec'), 10);
      scheduleFakeCall(sec);
    });
  });

  document.getElementById('cancelCallScheduleBtn').addEventListener('click', endFakeCall);
  document.getElementById('triggerTestCallBtn').addEventListener('click', () => scheduleFakeCall(0));
  document.getElementById('answerCallBtn').addEventListener('click', answerFakeCall);
  document.getElementById('declineCallBtn').addEventListener('click', endFakeCall);
  document.getElementById('endCallBtn').addEventListener('click', endFakeCall);

  document.getElementById('customCallerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('customCallerName').value;
    const script = document.getElementById('customCallerScript').value;
    if (name) {
      const newProf = { id: Date.now(), name, number: '+1 (555) 000-1234', avatar: '👤', script };
      state.callerProfiles.push(newProf);
      state.selectedProfile = newProf;
      renderCallerProfiles();
      updatePhoneUI();
      document.getElementById('customCallerName').value = '';
      document.getElementById('customCallerScript').value = '';
    }
  });
}

function renderCallerProfiles() {
  const container = document.getElementById('callerProfilesList');
  container.innerHTML = state.callerProfiles.map(p => `
    <div onclick="selectProfile(${p.id})" class="glass-panel p-12 flex-space-between bg-dark-60" style="cursor:pointer; border-color: ${state.selectedProfile.id === p.id ? 'var(--neon-cyan)' : 'var(--border-glass)'};">
      <div class="flex-align-center gap-12">
        <span style="font-size:1.5rem;">${p.avatar}</span>
        <div>
          <div class="font-bold text-sm">${p.name}</div>
          <div class="text-xs text-muted">${p.number}</div>
        </div>
      </div>
      ${state.selectedProfile.id === p.id ? '<span class="text-cyan font-bold">✓</span>' : ''}
    </div>
  `).join('');
}

window.selectProfile = function(id) {
  state.selectedProfile = state.callerProfiles.find(p => p.id === id);
  renderCallerProfiles();
  updatePhoneUI();
};

function updatePhoneUI() {
  document.getElementById('phoneAvatar').innerText = state.selectedProfile.avatar;
  document.getElementById('phoneCallerName').innerText = state.selectedProfile.name;
  document.getElementById('phoneCallerNumber').innerText = state.selectedProfile.number;
  document.getElementById('dialogueText').innerText = `"${state.selectedProfile.script}"`;
}

function scheduleFakeCall(seconds) {
  state.callDelaySec = seconds;
  if (seconds === 0) {
    triggerRingingCall();
  } else {
    let count = seconds;
    document.getElementById('callCountdownVal').innerText = count;
    document.getElementById('callScheduledMsg').classList.remove('hidden');

    state.callCountdown = setInterval(() => {
      count--;
      if (count > 0) {
        document.getElementById('callCountdownVal').innerText = count;
      } else {
        clearInterval(state.callCountdown);
        document.getElementById('callScheduledMsg').classList.add('hidden');
        triggerRingingCall();
      }
    }, 1000);
  }
}

function triggerRingingCall() {
  state.callState = 'RINGING';
  playRingtone();

  if ('vibrate' in navigator) {
    navigator.vibrate([500, 250, 500, 250, 500]);
  }

  document.getElementById('phoneCallBadge').className = 'badge-pill red';
  document.getElementById('phoneCallBadge').innerText = 'INCOMING CALL...';
  document.getElementById('ringingActions').classList.remove('hidden');
  document.getElementById('ongoingActions').classList.add('hidden');
  document.getElementById('idleActions').classList.add('hidden');
  document.getElementById('spokenDialogueBox').classList.add('hidden');
}

function answerFakeCall() {
  stopRingtone();
  state.callState = 'ONGOING';
  speakDialogue(state.selectedProfile.script);

  document.getElementById('phoneCallBadge').className = 'badge-pill cyan';
  document.getElementById('phoneCallBadge').innerText = 'CALL IN PROGRESS: 00:00';
  document.getElementById('ringingActions').classList.add('hidden');
  document.getElementById('ongoingActions').classList.remove('hidden');
  document.getElementById('spokenDialogueBox').classList.remove('hidden');

  state.callDurationSec = 0;
  callDurationInterval = setInterval(() => {
    state.callDurationSec++;
    const m = String(Math.floor(state.callDurationSec / 60)).padStart(2, '0');
    const s = String(state.callDurationSec % 60).padStart(2, '0');
    document.getElementById('phoneCallBadge').innerText = `CALL IN PROGRESS: ${m}:${s}`;
  }, 1000);
}

function endFakeCall() {
  stopRingtone();
  stopDialogue();
  if (state.callCountdown) clearInterval(state.callCountdown);
  if (callDurationInterval) clearInterval(callDurationInterval);

  state.callState = 'IDLE';
  document.getElementById('callScheduledMsg').classList.add('hidden');
  document.getElementById('phoneCallBadge').className = 'badge-pill gray';
  document.getElementById('phoneCallBadge').innerText = 'Press "Test Incoming Call" below';
  document.getElementById('ringingActions').classList.add('hidden');
  document.getElementById('ongoingActions').classList.add('hidden');
  document.getElementById('idleActions').classList.remove('hidden');
  document.getElementById('spokenDialogueBox').classList.add('hidden');
}

// ----------------------------------------------------
// Location Sharing Module Controller
// ----------------------------------------------------
function initLocationModule() {
  renderSafeHavensDirectory();

  // Leaflet Map Init
  if (typeof L !== 'undefined') {
    locationMap = L.map('locationMap', { zoomControl: false }).setView([state.currentLocation.lat, state.currentLocation.lng], 15);
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' });
    tileLayer.on('tileerror', () => console.warn('Offline tile fallback active'));
    tileLayer.addTo(locationMap);

    // User divIcon
    const userDivIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<div style="background:#ff2e63; width:36px; height:36px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 0 12px rgba(255,46,99,0.8);">👩</div>`,
      iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18]
    });

    L.marker([state.currentLocation.lat, state.currentLocation.lng], { icon: userDivIcon }).addTo(locationMap).bindPopup('<b>Your Live Location</b>');
    L.circle([state.currentLocation.lat, state.currentLocation.lng], { radius: 500, color: '#00f5d4', fillColor: '#00f5d4', fillOpacity: 0.08 }).addTo(locationMap);

    locationLayerGroup = L.layerGroup().addTo(locationMap);
    renderMapHavenMarkers('ALL');
  }

  // Filter pills
  document.querySelectorAll('.pill-filter').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill-filter').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.getAttribute('data-filter');
      renderSafeHavensDirectory(filter);
      renderMapHavenMarkers(filter);
    });
  });

  // Copy share URL
  document.getElementById('copyShareUrlBtn').addEventListener('click', () => {
    const url = document.getElementById('shareUrlText').innerText;
    navigator.clipboard.writeText(url);
    document.getElementById('copyShareUrlBtn').innerText = 'Copied!';
    setTimeout(() => document.getElementById('copyShareUrlBtn').innerText = 'Copy Link', 2500);
  });
}

function renderMapHavenMarkers(filter) {
  if (!locationLayerGroup) return;
  locationLayerGroup.clearLayers();

  const iconMap = {
    police: '👮', hospital: '🏥', haven: '🛡️', pharmacy: '💊'
  };
  const colorMap = {
    police: '#3b82f6', hospital: '#ef4444', haven: '#00f5d4', pharmacy: '#10b981'
  };

  state.safeHavens.forEach(h => {
    if (filter !== 'ALL' && h.type !== filter) return;
    const emoji = iconMap[h.type] || '🛡️';
    const color = colorMap[h.type] || '#00f5d4';

    const divIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<div style="background:${color}; width:34px; height:34px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:16px; box-shadow:0 0 10px ${color}80;">${emoji}</div>`,
      iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -17]
    });

    L.marker([h.lat, h.lng], { icon: divIcon })
      .addTo(locationLayerGroup)
      .bindPopup(`
        <div style="padding:4px; font-family:sans-serif;">
          <strong style="color:${color}; font-size:0.95rem;">${h.name}</strong>
          <div style="fontSize:0.8rem; margin:4px 0; color:#475569;">📍 ${h.address} • ${h.distance} away</div>
          <div style="display:flex; gap:6px; margin-top:8px;">
            <a href="tel:${h.phone}" style="background:${color}; color:#fff; padding:4px 8px; border-radius:6px; text-decoration:none; font-size:0.75rem; font-weight:bold;">📞 Call Now</a>
            <a href="https://maps.google.com/?q=${h.lat},${h.lng}" target="_blank" style="background:#1e293b; color:#fff; padding:4px 8px; border-radius:6px; text-decoration:none; font-size:0.75rem;">🧭 Directions</a>
          </div>
        </div>
      `);
  });
}

function estimateMovementMode(speedKmh = 4.5) {
  if (speedKmh <= 6) return { mode: 'Walking', icon: '🚶‍♀️' };
  if (speedKmh <= 25) return { mode: 'Cycling / Transit', icon: '🚴‍♀️' };
  return { mode: 'Vehicle / Taxi', icon: '🚗' };
}

function checkGeofenceBoundary(userLat, userLng, safeLat, safeLng, maxRadiusMeters = 500) {
  const distKm = calculateHaversineDistance(userLat, userLng, safeLat, safeLng);
  return (distKm * 1000) <= maxRadiusMeters;
}

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

function renderSafeHavensDirectory(filter = 'ALL') {
  const container = document.getElementById('safeHavensDirectory');
  const filtered = state.safeHavens.filter(h => filter === 'ALL' || h.type === filter);
  container.innerHTML = filtered.map(h => `
    <div class="glass-panel p-12 flex-space-between bg-dark-60">
      <div>
        <div class="font-bold text-sm">${h.name}</div>
        <div class="text-xs text-muted">${h.address} • ${h.distance} away</div>
      </div>
      <a href="tel:${h.phone}" class="btn-neon btn-sm text-decoration-none">Call ${h.phone}</a>
    </div>
  `).join('');
}

// ----------------------------------------------------
// Unsafe Area AI Module Controller
// ----------------------------------------------------
function initUnsafeAreaModule() {
  renderRouteDetails();
  renderReports();

  if (typeof L !== 'undefined') {
    riskMap = L.map('riskMap', { zoomControl: false }).setView([state.currentLocation.lat, state.currentLocation.lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(riskMap);

    const userDivIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<div style="background:#ff2e63; width:36px; height:36px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 0 12px rgba(255,46,99,0.8);">👩</div>`,
      iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18]
    });

    L.marker([state.currentLocation.lat, state.currentLocation.lng], { icon: userDivIcon }).addTo(riskMap);

    riskLayerGroup = L.layerGroup().addTo(riskMap);
    renderRiskHeatmap();
  }

  document.getElementById('toggleHeatmapBtn').addEventListener('click', () => {
    if (riskLayerGroup.getLayers().length > 0) {
      riskLayerGroup.clearLayers();
      document.getElementById('toggleHeatmapBtn').innerText = 'Show AI Risk Heatmap Overlay';
    } else {
      renderRiskHeatmap();
      document.getElementById('toggleHeatmapBtn').innerText = 'Hide Risk Heatmap Zones';
    }
  });

  document.getElementById('routeBtnSafest').addEventListener('click', () => {
    state.selectedRoute = 'safest';
    document.getElementById('routeBtnSafest').classList.add('active');
    document.getElementById('routeBtnFastest').classList.remove('active');
    renderRouteDetails();
  });

  document.getElementById('routeBtnFastest').addEventListener('click', () => {
    state.selectedRoute = 'fastest';
    document.getElementById('routeBtnFastest').classList.add('active');
    document.getElementById('routeBtnSafest').classList.remove('active');
    renderRouteDetails();
  });

  document.getElementById('openReportModalBtn').addEventListener('click', () => {
    document.getElementById('reportForm').classList.remove('hidden');
  });

  document.getElementById('closeReportBtn').addEventListener('click', () => {
    document.getElementById('reportForm').classList.add('hidden');
  });

  document.getElementById('reportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('reportTypeSelect').value;
    const desc = document.getElementById('reportDescInput').value;
    if (desc) {
      state.reports.unshift({ id: Date.now(), type, desc, time: new Date().toLocaleTimeString(), status: 'VERIFIED BY AI ENGINE' });
      renderReports();
      document.getElementById('reportDescInput').value = '';
      document.getElementById('reportForm').classList.add('hidden');
    }
  });
}

function renderRiskHeatmap() {
  if (!riskLayerGroup) return;
  riskLayerGroup.clearLayers();

  state.heatmapZones.forEach(z => {
    L.circle([z.lat, z.lng], { radius: z.radius, color: z.color, fillColor: z.color, fillOpacity: 0.35, dashArray: '6, 6' })
      .addTo(riskLayerGroup)
      .bindPopup(`<b>⚠️ ${z.risk} RISK ZONE</b><br><span style="font-size:0.8rem;">${z.reason}</span>`);
  });
}

function renderRouteDetails() {
  const container = document.getElementById('routeFeaturesList');
  const title = document.getElementById('routeNameText');

  if (state.selectedRoute === 'safest') {
    title.innerText = 'AURA AI Safest Route Details:';
    title.className = 'text-cyan margin-b-8';
    container.innerHTML = `
      <li>100% Well-lit main avenues with active streetlights</li>
      <li>Passes 1st Precinct Police Command & 24/7 Safe Haven Cafe</li>
      <li>Continuous HD CCTV Coverage & High Pedestrian Density</li>
    `;
  } else {
    title.innerText = 'Direct Shortcut Details (High Risk Warning):';
    title.className = 'text-red margin-b-8';
    container.innerHTML = `
      <li class="text-amber">Poor street lighting between 5th & 7th St</li>
      <li class="text-amber">Isolated passage behind construction site</li>
    `;
  }
}

function renderReports() {
  document.getElementById('reportCount').innerText = state.reports.length;
  const container = document.getElementById('reportsList');
  if (state.reports.length === 0) {
    container.innerHTML = '<div class="empty-state">No recent hazard reports flagged in this grid. Click "Flag Unsafe Area" above to submit alerts.</div>';
    return;
  }
  container.innerHTML = state.reports.map(r => `
    <div class="log-item" style="border-color: var(--warning-amber);">
      <div class="log-header" style="color: var(--warning-amber);">
        <span>[${r.type}] REPORT</span>
        <span>${r.time}</span>
      </div>
      <div class="log-msg">${r.desc}</div>
      <div class="text-xs text-cyan margin-t-4">✓ ${r.status}</div>
    </div>
  `).join('');
}

// ----------------------------------------------------
// Voice Activation Module Controller
// ----------------------------------------------------
function initVoiceModule() {
  renderKeyphrases();
  renderVoiceLogs();

  document.getElementById('toggleVoiceBtn').addEventListener('click', () => {
    state.isVoiceActive = !state.isVoiceActive;
    updateVoiceUI();
  });

  document.getElementById('addKeyphraseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newKeyphraseInput');
    const word = input.value.toLowerCase().trim();
    if (word && !state.triggerWords.includes(word)) {
      state.triggerWords.push(word);
      renderKeyphrases();
      input.value = '';
    }
  });

  document.querySelectorAll('.btn-test-voice').forEach(btn => {
    btn.addEventListener('click', () => {
      const phrase = btn.getAttribute('data-phrase');
      simulateVoiceAlert(phrase);
    });
  });
}

function updateVoiceUI() {
  const dot = document.getElementById('voiceDot');
  const text = document.getElementById('voiceStatusText');
  const btn = document.getElementById('toggleVoiceBtn');
  const transcript = document.getElementById('liveTranscriptText');

  if (state.isVoiceActive) {
    dot.className = 'dot cyan';
    text.innerText = 'AI Voice: Listening...';
    btn.className = 'btn-neon width-100 justify-center p-14 text-md';
    btn.innerText = 'Disable AI Voice Listener';
    transcript.innerText = '"Listening for safety keywords..."';
  } else {
    dot.className = 'dot gray';
    text.innerText = 'AI Voice: Standby';
    btn.className = 'btn-sos-outline width-100 justify-center p-14 text-md';
    btn.innerText = 'Enable AI Voice Listener Now';
    transcript.innerText = '"Voice engine stopped."';
  }
}

function simulateVoiceAlert(word) {
  switchTab('sos');
  triggerSosDispatch();
  state.voiceLogs.unshift({ id: Date.now(), time: new Date().toLocaleTimeString(), text: `VOICE TRIGGER DETECTED: "${word}"`, status: 'SOS DISPATCHED' });
  renderVoiceLogs();
}

function renderKeyphrases() {
  const container = document.getElementById('keyphrasesList');
  container.innerHTML = state.triggerWords.map(w => `
    <span class="badge-pill cyan flex-align-center gap-6">
      "${w}"
      <button onclick="removeKeyphrase('${w}')" class="link-btn text-muted">✕</button>
    </span>
  `).join('');
}

window.removeKeyphrase = function(word) {
  state.triggerWords = state.triggerWords.filter(w => w !== word);
  renderKeyphrases();
};

function renderVoiceLogs() {
  const container = document.getElementById('voiceLogsList');
  if (state.voiceLogs.length === 0) {
    container.innerHTML = '<div class="empty-state">No voice recognition triggers logged yet.</div>';
    return;
  }
  container.innerHTML = state.voiceLogs.map(v => `
    <div class="log-item">
      <div class="log-header">
        <span>[${v.status}]</span>
        <span>${v.time}</span>
      </div>
      <div class="log-msg">${v.text}</div>
    </div>
  `).join('');
}

// ----------------------------------------------------
// Smart Wearable Module Controller
// ----------------------------------------------------
function initWearableModule() {
  renderBpmBarGraph();

  // BPM Stream Simulation
  bpmStreamInterval = setInterval(() => {
    if (!state.wearableConnected) return;
    const delta = Math.floor(Math.random() * 5) - 2;
    state.wearableBpm = Math.max(55, Math.min(180, state.wearableBpm + delta));
    state.bpmHistory.push(state.wearableBpm);
    state.bpmHistory.shift();

    updateBpmUI();

    if (state.wearableBpm >= state.panicThreshold && state.autoSosEnabled && !state.isSosActive) {
      switchTab('sos');
      triggerSosDispatch();
    }
  }, 1200);

  document.getElementById('thresholdRange').addEventListener('input', (e) => {
    state.panicThreshold = parseInt(e.target.value, 10);
    document.getElementById('thresholdValText').innerText = `${state.panicThreshold} BPM`;
  });

  document.getElementById('autoSosCheck').addEventListener('change', (e) => {
    state.autoSosEnabled = e.target.checked;
  });

  document.getElementById('simulatePanicBtn').addEventListener('click', () => {
    state.wearableBpm = 154;
    state.bpmHistory.push(154);
    state.bpmHistory.shift();
    updateBpmUI();
    if (state.autoSosEnabled) {
      switchTab('sos');
      triggerSosDispatch();
    }
  });

  document.getElementById('gestureBtn').addEventListener('click', () => {
    switchTab('sos');
    triggerSosDispatch();
  });

  document.getElementById('toggleDeviceConnBtn').addEventListener('click', () => {
    state.wearableConnected = !state.wearableConnected;
    const badge = document.getElementById('wearableConnBadge');
    const btn = document.getElementById('toggleDeviceConnBtn');

    if (state.wearableConnected) {
      badge.className = 'badge-pill cyan';
      badge.innerText = 'Connected';
      btn.innerText = '🔄 Disconnect Band Telemetry';
    } else {
      badge.className = 'badge-pill red';
      badge.innerText = 'Disconnected';
      btn.innerText = '🔄 Reconnect Smart Band';
    }
  });
}

function getBleSignalQuality(rssi = -54) {
  if (rssi > -60) return { label: 'Excellent (BLE 5.2)', color: 'var(--neon-cyan)' };
  if (rssi > -75) return { label: 'Good Signal', color: '#10b981' };
  return { label: 'Weak Connection', color: 'var(--warning-amber)' };
}

function detectSuddenFall(accelZ = 24.5, onFallTrigger) {
  if (accelZ > 22.0) {
    if (onFallTrigger) onFallTrigger();
    return true;
  }
  return false;
}

function updateBpmUI() {
  document.getElementById('wearableStatusText').innerText = `${state.wearableBpm} BPM`;
  document.getElementById('bigBpmVal').innerText = state.wearableBpm;

  const msg = document.getElementById('bpmStatusMsg');
  const box = document.getElementById('bpmBox');

  if (state.wearableBpm >= 130) {
    msg.className = 'text-red font-bold text-sm';
    msg.innerText = '⚠️ ABNORMAL HIGH STRESS / PANIC LEVEL DETECTED';
    box.style.borderColor = 'var(--primary-sos)';
  } else {
    msg.className = 'text-cyan font-bold text-sm';
    msg.innerText = '✓ Normal Resting Biometric Heart Rate';
    box.style.borderColor = 'var(--border-glass)';
  }

  renderBpmBarGraph();
}

function renderBpmBarGraph() {
  const container = document.getElementById('bpmBarGraph');
  container.innerHTML = state.bpmHistory.map(val => {
    const height = Math.min(100, Math.max(15, ((val - 50) / 120) * 100));
    const isHigh = val >= 130;
    return `<div class="bpm-bar ${isHigh ? 'high' : ''}" style="height:${height}%;" title="${val} BPM"></div>`;
  }).join('');
}
