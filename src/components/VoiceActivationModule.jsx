import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Radio, 
  Volume2, 
  Zap, 
  Sparkles, 
  ShieldAlert, 
  Check, 
  Plus, 
  Trash2,
  Activity
} from 'lucide-react';
import { 
  startVoiceListener, 
  stopVoiceListener, 
  DEFAULT_TRIGGER_WORDS, 
  simulateVoiceTrigger,
  isSpeechSupported 
} from '../utils/voiceRecognition';

export default function VoiceActivationModule({ isVoiceActive, setIsVoiceActive, onTriggerSos }) {
  const [triggerWords, setTriggerWords] = useState(DEFAULT_TRIGGER_WORDS);
  const [newKeyword, setNewKeyword] = useState('');
  const [speechTranscript, setSpeechTranscript] = useState('Listening for safety keywords...');
  const [voiceLogs, setVoiceLogs] = useState([
    { id: 1, time: '07:00:12 AM', text: 'AI Voice Engine Initialized on Background Mic Channel', status: 'STANDBY' }
  ]);

  const speechAvailable = isSpeechSupported();

  const handleToggleVoice = () => {
    if (isVoiceActive) {
      stopVoiceListener();
      setIsVoiceActive(false);
      setSpeechTranscript('Voice engine stopped.');
    } else {
      const res = startVoiceListener({
        triggerWords,
        onTrigger: (matchedWord, fullTranscript) => {
          onTriggerSos();
          const newLog = {
            id: Date.now(),
            time: new Date().toLocaleTimeString(),
            text: `EMERGENCY TRIGGER DETECTED: "${matchedWord}"`,
            status: 'SOS DISPATCHED'
          };
          setVoiceLogs(prev => [newLog, ...prev]);
        },
        onSpeechResult: (text) => {
          setSpeechTranscript(text);
        }
      });
      setIsVoiceActive(true);
      if (res.fallback) {
        setSpeechTranscript('Browser Speech API unavailable. Simulated keyword mode active.');
      }
    }
  };

  const handleSimulateTrigger = (word) => {
    simulateVoiceTrigger(word);
    onTriggerSos();
    const newLog = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      text: `SIMULATED VOICE TRIGGER: "${word}"`,
      status: 'SOS DISPATCHED'
    };
    setVoiceLogs(prev => [newLog, ...prev]);
  };

  const addKeyword = (e) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    const lower = newKeyword.toLowerCase().trim();
    if (!triggerWords.includes(lower)) {
      setTriggerWords([...triggerWords, lower]);
    }
    setNewKeyword('');
  };

  const removeKeyword = (word) => {
    setTriggerWords(triggerWords.filter(w => w !== word));
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Primary Voice Activation Controls */}
      <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        
        <div style={{ 
          background: isVoiceActive ? 'rgba(0, 245, 212, 0.15)' : 'rgba(255, 255, 255, 0.05)', 
          border: isVoiceActive ? '1px solid var(--neon-cyan)' : '1px solid var(--border-glass)',
          borderRadius: '50%', 
          width: '90px', 
          height: '90px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          marginBottom: '20px',
          boxShadow: isVoiceActive ? '0 0 30px rgba(0, 245, 212, 0.4)' : 'none'
        }}>
          {isVoiceActive ? (
            <Mic size={42} color="var(--neon-cyan)" />
          ) : (
            <MicOff size={42} color="var(--text-muted)" />
          )}
        </div>

        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
          AI Voice Trigger (Hands-Free SOS)
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: '380px', marginBottom: '24px' }}>
          Continuous ambient speech recognition allows you to invoke Emergency SOS by simply calling out preset distress keyphrases without touching your phone.
        </p>

        {/* Audio Waveform Animation Visualizer */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px', 
          height: '40px', 
          marginBottom: '24px',
          background: 'rgba(15, 20, 35, 0.6)',
          padding: '0 24px',
          borderRadius: '20px',
          border: '1px solid var(--border-glass)'
        }}>
          {[0.3, 0.6, 1.0, 0.4, 0.8, 1.2, 0.5, 0.9, 0.7, 0.4].map((delay, i) => (
            <div 
              key={i} 
              className="wave-bar" 
              style={{ 
                animationDelay: `${delay}s`,
                backgroundColor: isVoiceActive ? 'var(--neon-cyan)' : 'var(--text-dim)',
                animationPlayState: isVoiceActive ? 'running' : 'paused'
              }} 
            />
          ))}
        </div>

        {/* Live Audio Transcript Box */}
        <div className="glass-panel" style={{ width: '100%', padding: '14px', marginBottom: '24px', background: 'rgba(15, 20, 35, 0.8)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '700', marginBottom: '4px' }}>
            LIVE AMBIENT TRANSCRIPT STREAM
          </div>
          <div style={{ fontSize: '0.9rem', color: isVoiceActive ? 'var(--neon-cyan)' : 'var(--text-muted)', fontStyle: 'italic' }}>
            "{speechTranscript}"
          </div>
        </div>

        {/* Big Toggle Button */}
        <button 
          onClick={handleToggleVoice}
          className={isVoiceActive ? 'btn-neon' : 'btn-sos-outline'}
          style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem' }}
        >
          {isVoiceActive ? <MicOff size={20} /> : <Mic size={20} />}
          {isVoiceActive ? 'Disable AI Voice Listener' : 'Enable AI Voice Listener Now'}
        </button>

      </div>

      {/* Trigger Words Manager & Voice Logs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Keyword Manager */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Radio size={20} color="var(--neon-cyan)" />
            Active Distress Keyphrases ({triggerWords.length})
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            {triggerWords.map(word => (
              <div 
                key={word} 
                className="glass-panel" 
                style={{ 
                  padding: '6px 12px', 
                  borderRadius: '16px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  background: 'rgba(0, 245, 212, 0.1)',
                  borderColor: 'var(--neon-cyan)',
                  fontSize: '0.85rem'
                }}
              >
                <span style={{ color: 'var(--neon-cyan)', fontWeight: '700' }}>"{word}"</span>
                <button 
                  onClick={() => removeKeyword(word)} 
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Add custom keyword form */}
          <form onSubmit={addKeyword} style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              placeholder='Add new phrase e.g. "Security Code Red"' 
              value={newKeyword} 
              onChange={(e) => setNewKeyword(e.target.value)} 
              className="glass-input"
              style={{ flex: '1', fontSize: '0.85rem' }}
            />
            <button type="submit" className="btn-neon" style={{ padding: '8px 14px' }}>
              <Plus size={16} /> Add Phrase
            </button>
          </form>

          {/* Test Voice Simulation */}
          <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '10px' }}>
              TEST VOICE TRIGGER SIMULATION
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {triggerWords.slice(0, 3).map(word => (
                <button 
                  key={word} 
                  onClick={() => handleSimulateTrigger(word)}
                  className="btn-sos-outline"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  🗣️ Test Say "{word}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Voice Trigger History Log */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} color="var(--primary-sos)" />
            Voice Engine Recognition History
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
            {voiceLogs.map(log => (
              <div key={log.id} style={{ background: 'rgba(15, 20, 35, 0.6)', borderLeft: '3px solid var(--neon-cyan)', padding: '10px 12px', borderRadius: '0 8px 8px 0', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--neon-cyan)', fontWeight: '700' }}>
                  <span>[{log.status}]</span>
                  <span>{log.time}</span>
                </div>
                <div style={{ color: 'var(--text-main)', marginTop: '4px' }}>{log.text}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
