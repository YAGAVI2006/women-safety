import React, { useState } from 'react';
import Navbar from './components/Navbar';
import SOSModule from './components/SOSModule';
import FakeCallModule from './components/FakeCallModule';
import LocationSharingModule from './components/LocationSharingModule';
import UnsafeAreaModule from './components/UnsafeAreaModule';
import VoiceActivationModule from './components/VoiceActivationModule';
import WearableModule from './components/WearableModule';
import { DEFAULT_LOCATION } from './utils/safetyEngine';
import { ShieldAlert, Volume2, X } from 'lucide-react';
import { stopEmergencySiren } from './utils/audioSynth';

export default function App() {
  const [activeTab, setActiveTab] = useState('sos');
  const [isSosActive, setIsSosActive] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [wearableBpm, setWearableBpm] = useState(76);
  const [currentLocation, setCurrentLocation] = useState(DEFAULT_LOCATION);

  const handleGlobalSosTrigger = () => {
    setIsSosActive(true);
    setActiveTab('sos');
  };

  const handleCancelGlobalSos = () => {
    setIsSosActive(false);
    stopEmergencySiren();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Active SOS High Priority Banner */}
      {isSosActive && (
        <div style={{ 
          background: 'linear-gradient(90deg, #ff0000 0%, #900000 100%)', 
          color: '#ffffff', 
          padding: '12px 24px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          boxShadow: '0 4px 20px rgba(255, 0, 0, 0.6)',
          zIndex: 9999
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '800', fontSize: '1rem' }}>
            <ShieldAlert size={24} className="pulse-icon" />
            <span>🚨 EMERGENCY SOS ACTIVE — LIVE TELEMETRY & GPS STREAMING TO POLICE COMMAND & CONTACTS</span>
          </div>
          <button 
            onClick={handleCancelGlobalSos} 
            style={{ 
              background: 'rgba(255, 255, 255, 0.2)', 
              border: '1px solid #fff', 
              color: '#fff', 
              padding: '6px 16px', 
              borderRadius: '20px', 
              fontWeight: '700', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <X size={16} /> Disarm SOS Alert
          </button>
        </div>
      )}

      {/* Main Container */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 20px 40px', width: '100%', flex: '1' }}>
        
        {/* Top Navbar */}
        <Navbar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isVoiceActive={isVoiceActive} 
          isSosActive={isSosActive}
          onTriggerSos={handleGlobalSosTrigger}
          wearableBpm={wearableBpm}
        />

        {/* Tab Modules Routing */}
        <main>
          {activeTab === 'sos' && (
            <SOSModule 
              isSosActive={isSosActive} 
              setIsSosActive={setIsSosActive} 
              currentLocation={currentLocation} 
            />
          )}

          {activeTab === 'fakecall' && (
            <FakeCallModule />
          )}

          {activeTab === 'location' && (
            <LocationSharingModule 
              currentLocation={currentLocation} 
            />
          )}

          {activeTab === 'prediction' && (
            <UnsafeAreaModule 
              currentLocation={currentLocation} 
            />
          )}

          {activeTab === 'voice' && (
            <VoiceActivationModule 
              isVoiceActive={isVoiceActive} 
              setIsVoiceActive={setIsVoiceActive} 
              onTriggerSos={handleGlobalSosTrigger}
            />
          )}

          {activeTab === 'wearable' && (
            <WearableModule 
              wearableBpm={wearableBpm} 
              setWearableBpm={setWearableBpm} 
              onTriggerSos={handleGlobalSosTrigger}
            />
          )}
        </main>

        {/* Footer */}
        <footer style={{ marginTop: '60px', borderTop: '1px solid var(--border-glass)', paddingTop: '24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.82rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span>🔒 256-Bit Encrypted Broadcast</span>
            <span>📡 Continuous GPS Telemetry</span>
            <span>🤖 AI Danger Heatmap Model 2.0</span>
            <span>⌚ Web Bluetooth 5.2 Wearable Protocol</span>
          </div>
          <p>© 2026 AURA Safety Platform — Next-Gen AI Women Safety & Smart Emergency Defense System.</p>
        </footer>

      </div>
    </div>
  );
}
