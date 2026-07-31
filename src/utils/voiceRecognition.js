// Web Speech Recognition & AI Voice Activation Service

let recognition = null;
let isListening = false;
let onTriggerCallback = null;
let onSpeechResultCallback = null;

export const DEFAULT_TRIGGER_WORDS = ['help me', 'guardian sos', 'code red', 'emergency', 'save me'];

export function isSpeechSupported() {
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export function startVoiceListener(options = {}) {
  const {
    triggerWords = DEFAULT_TRIGGER_WORDS,
    onTrigger,
    onSpeechResult,
    onError
  } = options;

  onTriggerCallback = onTrigger;
  onSpeechResultCallback = onSpeechResult;

  if (!isSpeechSupported()) {
    console.warn('SpeechRecognition API not natively supported in this browser environment. Fallback mode active.');
    isListening = true;
    return { success: false, fallback: true };
  }

  try {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const lower = transcript.toLowerCase().trim();

      if (onSpeechResultCallback) {
        onSpeechResultCallback(lower);
      }

      // Check for trigger words
      const matched = triggerWords.find(word => lower.includes(word.toLowerCase()));
      if (matched) {
        console.log(`[AURA Voice Trigger] Alert keyword detected: "${matched}"`);
        if (onTriggerCallback) {
          onTriggerCallback(matched, lower);
        }
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      if (onError) onError(event.error);
    };

    recognition.onend = () => {
      // Auto restart if continuous mode is enabled
      if (isListening && recognition) {
        try {
          recognition.start();
        } catch (e) {
          // ignore
        }
      }
    };

    recognition.start();
    isListening = true;
    return { success: true, fallback: false };
  } catch (err) {
    console.error('Failed to start voice listener:', err);
    isListening = false;
    return { success: false, error: err.message };
  }
}

export function stopVoiceListener() {
  isListening = false;
  if (recognition) {
    try {
      recognition.stop();
      recognition = null;
    } catch (e) {
      console.warn('Error stopping recognition:', e);
    }
  }
}

export function getVoiceListeningStatus() {
  return isListening;
}

// Simulate trigger keyword for testing or fallback
export function simulateVoiceTrigger(keyword = 'help me') {
  if (onTriggerCallback) {
    onTriggerCallback(keyword, `Simulated voice command: "${keyword}"`);
  }
}
