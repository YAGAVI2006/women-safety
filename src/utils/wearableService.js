// Smart Wearable & Biometric Telemetry Service for AURA Safety

let bpmInterval = null;
let currentBpm = 76;
let isConnected = true;
let activeDevice = {
  name: 'AURA Smart Safety Band X1',
  type: 'Smart Ring & Band',
  battery: 88,
  signal: 'Strong (BLE 5.2)',
  status: 'Connected',
  lastSync: 'Just now'
};

export function getWearableInfo() {
  return activeDevice;
}

export function startHeartRateStream(onBpmUpdate, onPanicSpike) {
  if (bpmInterval) clearInterval(bpmInterval);

  bpmInterval = setInterval(() => {
    if (!isConnected) return;

    // Small fluctuation around base BPM
    const delta = Math.floor(Math.random() * 5) - 2;
    currentBpm = Math.max(55, Math.min(180, currentBpm + delta));

    if (onBpmUpdate) {
      onBpmUpdate(currentBpm);
    }

    // Check for high panic threshold (> 140 BPM)
    if (currentBpm >= 140 && onPanicSpike) {
      onPanicSpike(currentBpm);
    }
  }, 1200);
}

export function stopHeartRateStream() {
  if (bpmInterval) {
    clearInterval(bpmInterval);
    bpmInterval = null;
  }
}

export function triggerSimulatedPanicSpike(targetBpm = 152, onBpmUpdate, onPanicSpike) {
  currentBpm = targetBpm;
  if (onBpmUpdate) onBpmUpdate(currentBpm);
  if (onPanicSpike) onPanicSpike(currentBpm);
}

export function toggleDeviceConnection() {
  isConnected = !isConnected;
  activeDevice.status = isConnected ? 'Connected' : 'Disconnected';
  return isConnected;
}
