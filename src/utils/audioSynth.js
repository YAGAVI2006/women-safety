// Audio and Speech Synthesizer for AURA Safety Platform

let audioCtx = null;
let sirenOscillator1 = null;
let sirenOscillator2 = null;
let sirenGain = null;
let ringtoneInterval = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Emergency Alarm Siren (Web Audio API)
export function startEmergencySiren() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (sirenOscillator1) stopEmergencySiren();

    sirenOscillator1 = ctx.createOscillator();
    sirenOscillator2 = ctx.createOscillator();
    sirenGain = ctx.createGain();

    sirenOscillator1.type = 'sawtooth';
    sirenOscillator2.type = 'sine';

    sirenGain.gain.setValueAtTime(0.4, ctx.currentTime);

    sirenOscillator1.connect(sirenGain);
    sirenOscillator2.connect(sirenGain);
    sirenGain.connect(ctx.destination);

    let low = true;
    sirenOscillator1.frequency.setValueAtTime(800, ctx.currentTime);
    sirenOscillator2.frequency.setValueAtTime(805, ctx.currentTime);

    sirenOscillator1.start();
    sirenOscillator2.start();

    // Modulate pitch between 700Hz and 1200Hz for high urgency siren
    const interval = setInterval(() => {
      if (!sirenOscillator1) {
        clearInterval(interval);
        return;
      }
      const now = ctx.currentTime;
      if (low) {
        sirenOscillator1.frequency.exponentialRampToValueAtTime(1300, now + 0.3);
        sirenOscillator2.frequency.exponentialRampToValueAtTime(1305, now + 0.3);
      } else {
        sirenOscillator1.frequency.exponentialRampToValueAtTime(750, now + 0.3);
        sirenOscillator2.frequency.exponentialRampToValueAtTime(755, now + 0.3);
      }
      low = !low;
    }, 400);

    return true;
  } catch (e) {
    console.error('Audio siren error:', e);
    return false;
  }
}

export function stopEmergencySiren() {
  try {
    if (sirenOscillator1) {
      sirenOscillator1.stop();
      sirenOscillator1.disconnect();
      sirenOscillator1 = null;
    }
    if (sirenOscillator2) {
      sirenOscillator2.stop();
      sirenOscillator2.disconnect();
      sirenOscillator2 = null;
    }
    if (sirenGain) {
      sirenGain.disconnect();
      sirenGain = null;
    }
  } catch (e) {
    console.error('Error stopping siren:', e);
  }
}

// Phone Ringtone Generator
export function playRingtoneSound() {
  stopRingtoneSound();
  const ctx = getAudioContext();
  if (!ctx) return;

  const playBurst = () => {
    try {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(440, ctx.currentTime); // A4
      osc2.frequency.setValueAtTime(480, ctx.currentTime);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 1.8);
      osc2.stop(ctx.currentTime + 1.8);
    } catch (err) {
      console.warn('Ringtone sound error:', err);
    }
  };

  playBurst();
  ringtoneInterval = setInterval(playBurst, 2500);
}

export function stopRingtoneSound() {
  if (ringtoneInterval) {
    clearInterval(ringtoneInterval);
    ringtoneInterval = null;
  }
}

// Text-to-Speech simulation for Fake Call dialogue
export function speakFakeCallDialogue(text, voiceType = 'default') {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // clear previous
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = voiceType === 'deep' ? 0.8 : voiceType === 'gentle' ? 1.2 : 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Find a natural English voice if possible
      const preferred = voices.find(v => v.lang.includes('en') && v.name.includes('Google') || v.name.includes('Natural'));
      if (preferred) utterance.voice = preferred;
    }

    window.speechSynthesis.speak(utterance);
  }
}

export function stopFakeCallDialogue() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
