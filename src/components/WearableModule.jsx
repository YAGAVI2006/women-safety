import React, { useState, useEffect } from 'react';
import { 
  Watch, 
  Activity, 
  Heart, 
  Battery, 
  Wifi, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Zap,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { 
  getWearableInfo, 
  startHeartRateStream, 
  stopHeartRateStream, 
  triggerSimulatedPanicSpike,
  toggleDeviceConnection 
} from '../utils/wearableService';

export default function WearableModule({ wearableBpm, setWearableBpm, onTriggerSos }) {
  const [device, setDevice] = useState(getWearableInfo());
  const [bpmHistory, setBpmHistory] = useState([72, 75, 74, 76, 78, 76, 75, 77, 76]);
  const [panicThreshold, setPanicThreshold] = useState(140);
  const [autoSosEnabled, setAutoSosEnabled] = useState(true);

  useEffect(() => {
    startHeartRateStream(
      (newBpm) => {
        setWearableBpm(newBpm);
        setBpmHistory(prev => [...prev.slice(-14), newBpm]);
      },
      (panicBpm) => {
        if (autoSosEnabled) {
          onTriggerSos();
        }
      }
    );
    return () => stopHeartRateStream();
  }, [autoSosEnabled]);

  const handleSimulatePanic = () => {
    triggerSimulatedPanicSpike(
      154,
      (bpm) => {
        setWearableBpm(bpm);
        setBpmHistory(prev => [...prev.slice(-14), bpm]);
      },
      () => {
        if (autoSosEnabled) {
          onTriggerSos();
        }
      }
    );
  };

  const handleToggleConnection = () => {
    const isConn = toggleDeviceConnection();
    setDevice({ ...device, status: isConn ? 'Connected' : 'Disconnected' });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Device Pairing HUD */}
      <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Device Status Card Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'rgba(0, 245, 212, 0.12)', border: '1px solid var(--neon-cyan)', borderRadius: '16px', padding: '14px', display: 'flex' }}>
              <Watch size={32} color="var(--neon-cyan)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800' }}>{device.name}</h2>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{device.type} • Bluetooth 5.2 BLE</div>
            </div>
          </div>

          <span className="badge-pill" style={{ 
            background: device.status === 'Connected' ? 'rgba(0, 245, 212, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: device.status === 'Connected' ? 'var(--neon-cyan)' : '#ef4444',
            border: device.status === 'Connected' ? '1px solid var(--neon-cyan)' : '1px solid #ef4444'
          }}>
            {device.status}
          </span>
        </div>

        {/* Telemetry Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <div className="glass-panel" style={{ padding: '12px', textAlign: 'center', background: 'rgba(15, 20, 35, 0.6)' }}>
            <Battery size={18} color="var(--neon-cyan)" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>BATTERY</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800' }}>{device.battery}%</div>
          </div>
          <div className="glass-panel" style={{ padding: '12px', textAlign: 'center', background: 'rgba(15, 20, 35, 0.6)' }}>
            <Wifi size={18} color="var(--neon-cyan)" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>SIGNAL</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800' }}>-54 dBm</div>
          </div>
          <div className="glass-panel" style={{ padding: '12px', textAlign: 'center', background: 'rgba(15, 20, 35, 0.6)' }}>
            <Activity size={18} color="var(--neon-cyan)" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>LAST SYNC</div>
            <div style={{ fontSize: '0.85rem', fontWeight: '700', marginTop: '4px' }}>Just Now</div>
          </div>
        </div>

        {/* Big Live Heart Rate Visualizer */}
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', background: 'rgba(15, 20, 35, 0.8)', borderColor: wearableBpm > 130 ? 'var(--primary-sos)' : 'var(--border-glass)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px' }}>
            <Heart size={28} color={wearableBpm > 130 ? '#ff2e63' : '#ef4444'} style={{ animation: 'pulse-sos 1s infinite' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: wearableBpm > 130 ? 'var(--primary-sos)' : 'var(--text-main)' }}>
              {wearableBpm || 76}
            </span>
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '600' }}>BPM</span>
          </div>

          <div style={{ fontSize: '0.8rem', color: wearableBpm > 130 ? 'var(--primary-sos)' : 'var(--neon-cyan)', fontWeight: '700' }}>
            {wearableBpm > 130 ? '⚠️ ABNORMAL HIGH STRESS / PANIC LEVEL DETECTED' : '✓ Normal Resting Biometric Heart Rate'}
          </div>

          {/* Bar Graph Animation of BPM History */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '6px', height: '60px', marginTop: '20px' }}>
            {bpmHistory.map((val, idx) => {
              const heightPct = Math.min(100, Math.max(15, ((val - 50) / 120) * 100));
              const isHigh = val >= 130;
              return (
                <div 
                  key={idx}
                  style={{
                    width: '14px',
                    height: `${heightPct}%`,
                    background: isHigh ? 'var(--primary-sos)' : 'var(--neon-cyan)',
                    borderRadius: '4px',
                    transition: 'all 0.3s ease',
                    boxShadow: isHigh ? '0 0 10px rgba(255, 46, 99, 0.8)' : 'none'
                  }}
                  title={`${val} BPM`}
                />
              );
            })}
          </div>
        </div>

        {/* Toggle Connection Button */}
        <button 
          onClick={handleToggleConnection} 
          className="btn-neon"
          style={{ justifyContent: 'center', padding: '12px' }}
        >
          <RefreshCw size={16} />
          {device.status === 'Connected' ? 'Disconnect Band Telemetry' : 'Reconnect Smart Band'}
        </button>

      </div>

      {/* Panic Threshold & Hardware Gesture Simulator */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Biometric Panic Threshold Config */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={20} color="var(--neon-cyan)" />
            Biometric Panic SOS Trigger Engine
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
            When your heart rate surges rapidly past the safety threshold due to panic or physical assault, AURA automatically dispatches SOS alerts.
          </p>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700', marginBottom: '8px' }}>
              <span>PANIC BPM THRESHOLD:</span>
              <span style={{ color: 'var(--primary-sos)' }}>{panicThreshold} BPM</span>
            </div>
            <input 
              type="range" 
              min="110" 
              max="170" 
              value={panicThreshold} 
              onChange={(e) => setPanicThreshold(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary-sos)' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(15, 20, 35, 0.6)', padding: '12px 16px', borderRadius: '12px', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Auto-Trigger SOS on Panic Spike</span>
            <input 
              type="checkbox" 
              checked={autoSosEnabled} 
              onChange={(e) => setAutoSosEnabled(e.target.checked)} 
              style={{ width: '18px', height: '18px', accentColor: 'var(--neon-cyan)', cursor: 'pointer' }}
            />
          </div>

          {/* Test Panic Simulator Button */}
          <button 
            onClick={handleSimulatePanic}
            className="btn-sos-outline"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.9rem' }}
          >
            <Zap size={18} /> Simulate Sudden Heart-Rate Spike (154 BPM)
          </button>
        </div>

        {/* Wearable Hardware Gesture Simulator */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={20} color="var(--primary-sos)" />
            Smartwatch Hardware Button Gestures
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Smartwatch users can trigger discreet emergency SOS by double-clicking the side crown button or squeezing the safety band.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button 
              onClick={onTriggerSos}
              className="glass-panel"
              style={{
                padding: '20px',
                textAlign: 'center',
                cursor: 'pointer',
                flex: '1',
                borderColor: 'var(--primary-sos)',
                background: 'rgba(255, 46, 99, 0.1)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⌚ 💥</div>
              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--primary-sos)' }}>Double-Press Crown</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Simulate Hardware SOS</div>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
