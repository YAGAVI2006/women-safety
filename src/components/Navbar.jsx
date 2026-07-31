import React from 'react';
import { 
  ShieldAlert, 
  PhoneCall, 
  MapPin, 
  AlertTriangle, 
  Mic, 
  Watch, 
  Activity, 
  Radio, 
  Volume2,
  Lock
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  isVoiceActive, 
  isSosActive, 
  onTriggerSos,
  wearableBpm,
  wearableStatus
}) {
  const tabs = [
    { id: 'sos', label: 'Emergency SOS', icon: ShieldAlert, highlight: isSosActive },
    { id: 'fakecall', label: 'Fake Call', icon: PhoneCall },
    { id: 'location', label: 'Live Location', icon: MapPin },
    { id: 'prediction', label: 'Unsafe Area AI', icon: AlertTriangle },
    { id: 'voice', label: 'Voice Activation', icon: Mic, badge: isVoiceActive ? 'ACTIVE' : null },
    { id: 'wearable', label: 'Smart Wearable', icon: Watch, badge: wearableBpm ? `${wearableBpm} BPM` : null }
  ];

  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 24px 24px', padding: '16px 24px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #ff2e63 0%, #9d4edd 100%)', 
            padding: '10px', 
            borderRadius: '14px', 
            display: 'flex',
            boxShadow: '0 0 15px rgba(255, 46, 99, 0.4)'
          }}>
            <ShieldAlert size={26} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
                AURA <span style={{ color: 'var(--primary-sos)' }}>SAFETY</span>
              </h1>
              <span className="badge-pill" style={{ background: 'rgba(0, 245, 212, 0.15)', color: 'var(--neon-cyan)', border: '1px solid var(--neon-cyan)' }}>
                AI PROTECT 2.0
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Next-Gen Women Security & Incident Prevention
            </p>
          </div>
        </div>

        {/* System Telemetry Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          
          {/* Voice Indicator */}
          <div className="glass-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
            <Radio size={14} color={isVoiceActive ? '#00f5d4' : '#64748b'} className={isVoiceActive ? 'pulse-icon' : ''} />
            <span style={{ color: isVoiceActive ? 'var(--neon-cyan)' : 'var(--text-muted)', fontWeight: '600' }}>
              AI Voice: {isVoiceActive ? 'Listening...' : 'Standby'}
            </span>
          </div>

          {/* Smartwatch BPM Indicator */}
          <div className="glass-panel" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
            <Activity size={14} color={wearableBpm > 130 ? '#ff2e63' : '#00f5d4'} />
            <span style={{ color: wearableBpm > 130 ? 'var(--primary-sos)' : 'var(--text-main)', fontWeight: '600' }}>
              {wearableBpm ? `${wearableBpm} BPM` : 'Band Synced'}
            </span>
          </div>

          {/* Quick Instant SOS Header Trigger */}
          <button 
            onClick={onTriggerSos} 
            className="btn-sos-outline"
            style={{ 
              background: isSosActive ? 'var(--primary-sos)' : 'rgba(255, 46, 99, 0.15)', 
              color: isSosActive ? '#fff' : 'var(--primary-sos)',
              boxShadow: isSosActive ? '0 0 20px rgba(255, 46, 99, 0.8)' : 'none'
            }}
          >
            <ShieldAlert size={16} />
            {isSosActive ? 'SOS ACTIVE (CANCEL)' : 'INSTANT SOS'}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '8px', marginTop: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: isActive 
                  ? 'linear-gradient(135deg, rgba(255, 46, 99, 0.25) 0%, rgba(157, 78, 221, 0.25) 100%)' 
                  : 'rgba(15, 20, 35, 0.6)',
                border: isActive ? '1px solid var(--primary-sos)' : '1px solid var(--border-glass)',
                color: isActive ? '#ffffff' : 'var(--text-muted)',
                padding: '10px 18px',
                borderRadius: '12px',
                fontWeight: isActive ? '700' : '500',
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              <Icon size={16} color={isActive ? 'var(--primary-sos)' : 'var(--text-muted)'} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="badge-pill" style={{ 
                  fontSize: '0.65rem', 
                  background: 'var(--neon-cyan)', 
                  color: '#090d16',
                  padding: '2px 6px'
                }}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
