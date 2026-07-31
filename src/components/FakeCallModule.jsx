import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  PhoneOff, 
  PhoneIncoming, 
  User, 
  Clock, 
  Volume2, 
  Mic, 
  Check, 
  Sparkles,
  Zap,
  Play
} from 'lucide-react';
import { playRingtoneSound, stopRingtoneSound, speakFakeCallDialogue, stopFakeCallDialogue } from '../utils/audioSynth';

export default function FakeCallModule() {
  const [callerProfiles, setCallerProfiles] = useState([
    {
      id: 1,
      name: 'Dad',
      number: '+1 (555) 019-8821',
      avatar: '👨‍👧',
      script: 'Hey sweetheart! Where are you right now? I am pulling up to pick you up in 2 minutes, wait right there.',
      voiceType: 'deep'
    },
    {
      id: 2,
      name: 'Police Officer Davis',
      number: 'Metro Precinct - Direct',
      avatar: '👮‍♂️',
      script: 'This is Officer Davis from Metro Police Dispatch. We have your live GPS location tracked and units in the area.',
      voiceType: 'default'
    },
    {
      id: 3,
      name: 'Mom',
      number: '+1 (555) 012-4490',
      avatar: '👩‍👧',
      script: 'Hi honey! Are you on your way? Stay on the phone with me until you step inside.',
      voiceType: 'gentle'
    },
    {
      id: 4,
      name: 'Manager / Boss',
      number: '+1 (555) 018-3320',
      avatar: '💼',
      script: 'Hi, calling regarding the urgent project meeting. I need you to step into the office right away.',
      voiceType: 'default'
    }
  ]);

  const [selectedProfile, setSelectedProfile] = useState(callerProfiles[0]);
  const [timerDelay, setTimerDelay] = useState(0); // 0 = instant
  const [countdown, setCountdown] = useState(null);
  const [callState, setCallState] = useState('IDLE'); // IDLE, RINGING, ONGOING
  const [callDuration, setCallDuration] = useState(0);

  // Custom form
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [customScript, setCustomScript] = useState('');

  // Handle call timer countdown
  useEffect(() => {
    let timer;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      triggerRingingCall();
      setCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Handle call duration when ongoing
  useEffect(() => {
    let durationTimer;
    if (callState === 'ONGOING') {
      durationTimer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(durationTimer);
  }, [callState]);

  const scheduleCall = (delaySeconds) => {
    setTimerDelay(delaySeconds);
    if (delaySeconds === 0) {
      triggerRingingCall();
    } else {
      setCountdown(delaySeconds);
    }
  };

  const triggerRingingCall = () => {
    setCallState('RINGING');
    playRingtoneSound();
  };

  const answerCall = () => {
    stopRingtoneSound();
    setCallState('ONGOING');
    // Speak script via speech synthesis
    speakFakeCallDialogue(selectedProfile.script, selectedProfile.voiceType);
  };

  const endCall = () => {
    stopRingtoneSound();
    stopFakeCallDialogue();
    setCallState('IDLE');
    setCountdown(null);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleAddCustomProfile = (e) => {
    e.preventDefault();
    if (!customName) return;
    const newProf = {
      id: Date.now(),
      name: customName,
      number: customNumber || '+1 (555) 000-1234',
      avatar: '👤',
      script: customScript || 'Hey, stay on the line with me right now. I am right around the corner.',
      voiceType: 'default'
    };
    setCallerProfiles([...callerProfiles, newProf]);
    setSelectedProfile(newProf);
    setCustomName('');
    setCustomNumber('');
    setCustomScript('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Control Configuration Panel */}
      <div className="glass-panel" style={{ padding: '28px' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <PhoneCall size={24} color="var(--neon-cyan)" />
          Fake Call Generator
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '24px' }}>
          Simulate an authentic incoming phone call with realistic ringing, custom caller ID, and voice dialog to safely exit uncomfortable or threatening situations.
        </p>

        {/* Preset Delay Buttons */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontWeight: '600', marginBottom: '10px', display: 'block' }}>
            SELECT CALL DELAY TIMER
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            {[
              { label: 'Instant', sec: 0 },
              { label: '5 Sec', sec: 5 },
              { label: '15 Sec', sec: 15 },
              { label: '30 Sec', sec: 30 }
            ].map((preset) => (
              <button
                key={preset.sec}
                onClick={() => scheduleCall(preset.sec)}
                className="glass-panel"
                style={{
                  padding: '12px 8px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  color: countdown !== null && timerDelay === preset.sec ? 'var(--neon-cyan)' : 'var(--text-main)',
                  borderColor: countdown !== null && timerDelay === preset.sec ? 'var(--neon-cyan)' : 'var(--border-glass)',
                  background: countdown !== null && timerDelay === preset.sec ? 'rgba(0, 245, 212, 0.15)' : undefined
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {countdown !== null && (
            <div style={{ marginTop: '12px', color: 'var(--warning-amber)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} /> Incoming call scheduled in {countdown}s... 
              <button onClick={endCall} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textDecoration: 'underline' }}>Cancel</button>
            </div>
          )}
        </div>

        {/* Caller Profile Selection */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontWeight: '600', marginBottom: '10px', display: 'block' }}>
            CHOOSE CALLER PROFILE
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {callerProfiles.map((prof) => (
              <div
                key={prof.id}
                onClick={() => setSelectedProfile(prof)}
                className="glass-panel"
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'space-between',
                  cursor: 'pointer',
                  borderColor: selectedProfile.id === prof.id ? 'var(--neon-cyan)' : 'var(--border-glass)',
                  background: selectedProfile.id === prof.id ? 'rgba(0, 245, 212, 0.08)' : 'rgba(15, 20, 35, 0.5)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.5rem' }}>{prof.avatar}</span>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{prof.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{prof.number}</div>
                  </div>
                </div>
                {selectedProfile.id === prof.id && (
                  <Check size={18} color="var(--neon-cyan)" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Create Custom Profile */}
        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontWeight: '600', marginBottom: '10px', display: 'block' }}>
            CREATE CUSTOM CALLER
          </label>
          <form onSubmit={handleAddCustomProfile} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Caller Name (e.g. Brother, Inspector)" 
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="glass-input" 
              style={{ fontSize: '0.85rem' }}
            />
            <input 
              type="text" 
              placeholder="Spoken Voice Script Line" 
              value={customScript}
              onChange={(e) => setCustomScript(e.target.value)}
              className="glass-input" 
              style={{ fontSize: '0.85rem' }}
            />
            <button type="submit" className="btn-neon" style={{ justifyContent: 'center' }}>
              + Save & Select Profile
            </button>
          </form>
        </div>

      </div>

      {/* Realistic Mobile Phone Screen Simulator */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="phone-screen" style={{ width: '100%', maxWidth: '340px', minHeight: '560px', padding: '32px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
          
          {/* Phone Top Notch */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <div style={{ width: '110px', height: '18px', background: '#090d16', borderRadius: '12px' }}></div>
          </div>

          {/* Call Header Status */}
          <div style={{ textAlign: 'center', flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            
            <div style={{ fontSize: '3.8rem', marginBottom: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {selectedProfile.avatar}
            </div>

            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '4px' }}>
              {selectedProfile.name}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '12px' }}>
              {selectedProfile.number}
            </p>

            {/* Status indicator */}
            {callState === 'RINGING' && (
              <span className="badge-pill" style={{ background: 'var(--warning-amber)', color: '#000', animation: 'pulse-sos 1s infinite' }}>
                INCOMING CALL...
              </span>
            )}
            {callState === 'ONGOING' && (
              <span className="badge-pill" style={{ background: 'var(--neon-cyan)', color: '#000' }}>
                CALL IN PROGRESS: {formatTime(callDuration)}
              </span>
            )}
            {callState === 'IDLE' && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                Press "Instant" or timer above to test ring
              </span>
            )}

            {/* Spoken voice line preview during active call */}
            {callState === 'ONGOING' && (
              <div style={{ marginTop: '20px', background: 'rgba(0, 245, 212, 0.1)', border: '1px solid var(--neon-cyan)', borderRadius: '12px', padding: '12px', fontSize: '0.82rem', color: 'var(--neon-cyan)' }}>
                <Volume2 size={16} style={{ marginBottom: '4px' }} />
                <div>"{selectedProfile.script}"</div>
              </div>
            )}
          </div>

          {/* Bottom Action Controls (Answer / Decline) */}
          <div style={{ paddingBottom: '20px' }}>
            {callState === 'RINGING' && (
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                {/* Decline */}
                <button 
                  onClick={endCall}
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '64px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)'
                  }}
                >
                  <PhoneOff size={28} />
                </button>

                {/* Answer */}
                <button 
                  onClick={answerCall}
                  style={{
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '64px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)',
                    animation: 'pulse-sos 1.5s infinite'
                  }}
                >
                  <PhoneIncoming size={28} />
                </button>
              </div>
            )}

            {callState === 'ONGOING' && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button 
                  onClick={endCall}
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '68px',
                    height: '68px',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 0 25px rgba(239, 68, 68, 0.7)'
                  }}
                >
                  <PhoneOff size={30} />
                </button>
              </div>
            )}

            {callState === 'IDLE' && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button 
                  onClick={triggerRingingCall} 
                  className="btn-neon"
                  style={{ borderRadius: '24px', padding: '12px 24px', fontSize: '0.9rem' }}
                >
                  <Play size={16} /> Test Incoming Call Now
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
