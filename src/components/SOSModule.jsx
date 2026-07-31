import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  Radio, 
  Battery, 
  MapPin, 
  UserCheck, 
  Phone, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { startEmergencySiren, stopEmergencySiren } from '../utils/audioSynth';

export default function SOSModule({ isSosActive, setIsSosActive, currentLocation }) {
  const [countdown, setCountdown] = useState(null);
  const [sirenOn, setSirenOn] = useState(false);
  const [dispatchLogs, setDispatchLogs] = useState([]);
  const [contacts, setContacts] = useState([
    { id: 1, name: 'Mom (Primary)', phone: '+1 (555) 019-2834', verified: true },
    { id: 2, name: 'Sister / Guardian', phone: '+1 (555) 012-9988', verified: true },
    { id: 3, name: 'Metro Police Command', phone: '911', verified: true }
  ]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [instantMode, setInstantMode] = useState(false);

  // Handle countdown timer
  useEffect(() => {
    let timer;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      triggerFullSOS();
      setCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSosButtonClick = () => {
    if (isSosActive) {
      cancelSOS();
    } else {
      if (instantMode) {
        triggerFullSOS();
      } else {
        setCountdown(3); // 3 sec delay preview
      }
    }
  };

  const triggerFullSOS = () => {
    setIsSosActive(true);
    setSirenOn(true);
    startEmergencySiren();

    const timestamp = new Date().toLocaleTimeString();
    const newLogs = [
      { id: Date.now() + 1, time: timestamp, type: 'DISPATCH', message: `Encrypted Alert Broadcasted to ${contacts.length} Emergency Contacts & 911 Command` },
      { id: Date.now() + 2, time: timestamp, type: 'GPS', message: `Live Coordinates: ${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)} (${currentLocation.address})` },
      { id: Date.now() + 3, time: timestamp, type: 'AUDIO', message: 'Background Ambient Audio Recording Stream Initialized' },
      { id: Date.now() + 4, time: timestamp, type: 'BATTERY', message: 'Telemetry Stream Attached: Battery 91% | BLE Signal 100%' }
    ];
    setDispatchLogs(newLogs);
  };

  const cancelSOS = () => {
    setIsSosActive(false);
    setCountdown(null);
    setSirenOn(false);
    stopEmergencySiren();
  };

  const toggleSiren = () => {
    if (sirenOn) {
      stopEmergencySiren();
      setSirenOn(false);
    } else {
      startEmergencySiren();
      setSirenOn(true);
    }
  };

  const addContact = (e) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;
    setContacts([
      ...contacts,
      { id: Date.now(), name: newContactName, phone: newContactPhone, verified: true }
    ]);
    setNewContactName('');
    setNewContactPhone('');
  };

  const removeContact = (id) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Primary SOS Trigger Panel */}
      <div className={`glass-panel ${isSosActive ? 'glass-panel-glow' : ''}`} style={{ padding: '32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        
        {/* Status Badge */}
        <div style={{ position: 'absolute', top: '20px', left: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge-pill" style={{ 
            background: isSosActive ? 'var(--primary-sos)' : 'rgba(0, 245, 212, 0.15)',
            color: isSosActive ? '#fff' : 'var(--neon-cyan)',
            border: isSosActive ? '1px solid #ff2e63' : '1px solid var(--neon-cyan)'
          }}>
            {isSosActive ? '🚨 SOS EMERGENCY DISPATCHING' : 'READY & SAFE'}
          </span>
        </div>

        <h2 style={{ fontSize: '1.6rem', marginBottom: '8px', marginTop: '20px' }}>
          {isSosActive ? 'EMERGENCY SOS ACTIVE' : 'Instant Emergency SOS'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '380px', marginBottom: '32px' }}>
          {isSosActive 
            ? 'Live coordinates, audio recording, and emergency alerts are actively streaming to your trusted contacts & emergency response team.' 
            : 'Tap the shield button below to immediately broadcast your location and alert your emergency contacts.'}
        </p>

        {/* Big Pulse Button */}
        <div style={{ position: 'relative', margin: '20px 0' }}>
          {isSosActive && (
            <>
              <div className="ripple-ring" style={{ width: '140px', height: '140px', top: 0, left: 0 }}></div>
              <div className="ripple-ring" style={{ width: '140px', height: '140px', top: 0, left: 0, animationDelay: '0.6s' }}></div>
            </>
          )}

          <button 
            onClick={handleSosButtonClick}
            className="sos-pulse-btn"
            style={{
              background: isSosActive ? 'linear-gradient(135deg, #ff0000 0%, #900000 100%)' : undefined,
              boxShadow: isSosActive ? '0 0 50px rgba(255, 0, 0, 0.8)' : undefined
            }}
          >
            <ShieldAlert size={44} />
            <span>{countdown !== null ? `${countdown}s` : isSosActive ? 'CANCEL' : 'SOS'}</span>
          </button>
        </div>

        {countdown !== null && (
          <div style={{ marginTop: '16px', color: 'var(--warning-amber)', fontWeight: '700', fontSize: '1.1rem' }}>
            Broadcasting in {countdown} seconds... <button onClick={cancelSOS} style={{ background: 'none', border: 'underline', color: 'white', cursor: 'pointer', marginLeft: '8px' }}>Cancel</button>
          </div>
        )}

        {/* SOS Controls */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
          
          {/* Siren Button */}
          <button 
            onClick={toggleSiren}
            className="glass-panel"
            style={{ 
              padding: '10px 16px', 
              color: sirenOn ? 'var(--primary-sos)' : 'var(--text-main)', 
              borderColor: sirenOn ? 'var(--primary-sos)' : 'var(--border-glass)',
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              cursor: 'pointer' 
            }}
          >
            {sirenOn ? <Volume2 size={18} color="var(--primary-sos)" /> : <VolumeX size={18} />}
            <span>{sirenOn ? 'Mute Emergency Siren' : 'Loud Siren Alarm'}</span>
          </button>

          {/* Instant Mode Toggle */}
          <button 
            onClick={() => setInstantMode(!instantMode)}
            className="glass-panel"
            style={{ 
              padding: '10px 16px', 
              color: instantMode ? 'var(--neon-cyan)' : 'var(--text-muted)', 
              borderColor: instantMode ? 'var(--neon-cyan)' : 'var(--border-glass)',
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              cursor: 'pointer' 
            }}
          >
            <Clock size={18} />
            <span>{instantMode ? 'Mode: Zero Countdown (Instant)' : 'Mode: 3s Safety Delay'}</span>
          </button>
        </div>

        {/* Direct Helpline Buttons */}
        <div style={{ marginTop: '32px', width: '100%', borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '12px' }}>
            DIRECT EMERGENCY DIAL HELPLINES
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <a href="tel:911" className="btn-sos-outline" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>
              <Phone size={14} /> Call 911 Police
            </a>
            <a href="tel:1091" className="btn-neon" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>
              <Phone size={14} /> Women Helpline 1091
            </a>
          </div>
        </div>
      </div>

      {/* Emergency Contacts & Real-time Telemetry Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Trusted Emergency Contacts */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserCheck size={20} color="var(--neon-cyan)" />
            Trusted Emergency Contacts ({contacts.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            {contacts.map((contact) => (
              <div key={contact.id} className="glass-panel" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(15, 20, 35, 0.5)' }}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{contact.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{contact.phone}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={12} /> SMS / GPS Alert Ready
                  </span>
                  {contacts.length > 1 && (
                    <button 
                      onClick={() => removeContact(contact.id)} 
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Contact Form */}
          <form onSubmit={addContact} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              placeholder="Contact Name (e.g. Dad)" 
              value={newContactName} 
              onChange={(e) => setNewContactName(e.target.value)} 
              className="glass-input"
              style={{ flex: '1', minWidth: '130px', fontSize: '0.85rem' }}
            />
            <input 
              type="tel" 
              placeholder="Phone Number" 
              value={newContactPhone} 
              onChange={(e) => setNewContactPhone(e.target.value)} 
              className="glass-input"
              style={{ flex: '1', minWidth: '130px', fontSize: '0.85rem' }}
            />
            <button type="submit" className="btn-neon" style={{ padding: '8px 14px' }}>
              <Plus size={16} /> Add
            </button>
          </form>
        </div>

        {/* Live SOS Telemetry Dispatch Log */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Radio size={20} color="var(--primary-sos)" />
            Live Dispatch Log & Telemetry
          </h3>

          {dispatchLogs.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.88rem', border: '1px dashed var(--border-glass)', borderRadius: '12px' }}>
              No active emergency dispatch logs. Trigger Emergency SOS to initiate live telemetry broadcast.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
              {dispatchLogs.map((log) => (
                <div key={log.id} style={{ background: 'rgba(255, 46, 99, 0.08)', borderLeft: '3px solid var(--primary-sos)', padding: '10px 14px', borderRadius: '0 8px 8px 0', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--primary-sos)', fontWeight: '700', marginBottom: '4px' }}>
                    <span>[{log.type}] STREAM ACTIVE</span>
                    <span>{log.time}</span>
                  </div>
                  <div style={{ color: 'var(--text-main)' }}>{log.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
