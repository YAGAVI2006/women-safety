# 🛡️ AURA Safety - AI Women Safety & Smart Protection Platform

A comprehensive, next-generation AI-powered emergency response and proactive personal security platform designed to empower women with real-time risk prediction, instant SOS dispatch, realistic fake call generation, live location streaming, hands-free voice trigger, and wearable biometric telemetry.

![AURA Safety Platform](https://img.shields.io/badge/AURA_Safety-AI_Protect_2.0-00f5d4?style=for-the-badge&logo=shield)
![React 19](https://img.shields.io/badge/React-19.0-61dafb?style=for-the-badge&logo=react)
![Vite 8](https://img.shields.io/badge/Vite-8.0-646cff?style=for-the-badge&logo=vite)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=for-the-badge&logo=leaflet)

---

## 🌟 Key Features

### 🚨 1. Emergency SOS Center
- **Instant & Countdown Dispatch**: One-tap SOS trigger with a 3-second safety cancel timer or instant zero-delay dispatch mode.
- **Web Audio Siren Alarm**: High-pitch emergency siren synthesizer using Web Audio API to deter aggressors.
- **Encrypted Dispatch Telemetry**: Real-time log broadcasting live GPS coordinates, ambient audio recording stream status, battery level, and BLE signal to emergency contacts & 911 police command.
- **Helpline Quick Dials**: Instant direct dial links to Police (911) and Women Helpline (1091).

### 📞 2. Fake Call Generator
- **Customizable Caller Profiles**: Choose or build callers (e.g., *Dad*, *Mom*, *Police Officer*, *Manager*) with custom caller ID, phone number, and avatar.
- **Realistic Mobile Incoming Call UI**: Authentic full-screen mobile phone call screen with Answer/Decline controls, Web Audio ringtone oscillator, call duration counter, and Web Speech dialogue synthesis.
- **Timer Presets**: Schedule incoming calls instantly or with 5s, 15s, or 30s delays.

### 📍 3. Live Location Sharing & Verified Safe Hubs
- **Interactive Live Map**: Leaflet.js map with user marker and dynamic safe distance radius.
- **Shareable Live Track Links**: Generate encrypted tracking links with security PIN protection and customizable expiry times (30m, 2h, 8h, or destination arrival).
- **Verified Safe Havens**: Categorized map markers and directory for 1st Precinct Police Stations, 24/7 Hospitals, Verified Women Havens, and 24-Hour Pharmacies.

### ⚠️ 4. Unsafe Area AI Risk Engine & Safe Route Planner
- **Location AI Safety Index**: Dynamic safety score (0 - 100%) calculated based on time-of-day, street lighting density, historical crime data, and crowd telemetry.
- **Danger Zone Heatmaps**: Visual risk overlay with detailed threat explanations.
- **Safest Route vs. Direct Shortcut Engine**: Recommends well-lit, high-safety score paths monitored by CCTV & police stations instead of dark isolated alleys.
- **Community Hazard Reporter**: Submit real-time flags for broken streetlights or suspicious loitering.

### 🎙️ 5. AI Voice Activation (Hands-Free SOS)
- **Continuous Speech Recognition**: Web Speech API listener tracking distress keyphrases (*"help me"*, *"guardian sos"*, *"code red"*, *"emergency"*, *"save me"*).
- **Animated Audio Waveform**: Real-time audio frequency visualizer.
- **Simulation Suite**: Test voice trigger dispatch directly without needing a microphone.

### ⌚ 6. Smart Wearable Integration Hub
- **Bluetooth BLE Sync**: Telemetry dashboard for Apple Watch, Galaxy Watch, Fitbit, or AURA Smart Ring.
- **Biometric Heart Rate (BPM) Graph**: Real-time heart rate stream with automatic panic surge detection (triggers SOS when BPM > 140).
- **Hardware Crown Double-Press**: Test hardware double-press gesture SOS dispatch.

## 📋 Feature Matrix

| Feature Module | Engine / Protocol | Capabilities |
| :--- | :--- | :--- |
| **Emergency SOS** | Web Audio API + Battery API | 3s Safety Delay / Zero-Delay Mode, Siren Oscillator, Dispatch Telemetry |
| **Fake Call Generator** | SpeechSynthesis API | Realistic Mobile Phone Screen, Voice Script Reader, Delay Scheduler |
| **Live Location Map** | Leaflet.js | Dynamic Marker Popups, Safe Hub Filters (Police, Hospital, Haven), Encrypted Link Sharing |
| **Unsafe Area AI** | Risk Index Formula | Danger Heatmaps, Safest vs. Direct Shortcut Router, Hazard Reporter |
| **Voice Activation** | Web Speech API | Hands-Free Keyword Listener (`help me`, `code red`), Audio Frequency Visualizer |
| **Smart Wearable** | Web Bluetooth BLE | Heart Rate BPM Stream, Sudden Panic Surge SOS Auto-Trigger, Crown Double-Press Gesture |

---

## 🌐 Browser Compatibility Matrix

| Browser | Web Speech API | Web Audio Siren | Geolocation | Web Bluetooth | PWA Install |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Google Chrome** | ✅ Supported | ✅ Supported | ✅ Supported | ✅ Supported | ✅ Supported |
| **Microsoft Edge** | ✅ Supported | ✅ Supported | ✅ Supported | ✅ Supported | ✅ Supported |
| **Apple Safari (iOS/macOS)** | ⚠️ Speech Fallback | ✅ Supported | ✅ Supported | ⚠️ BLE Core | ✅ Supported |
| **Mozilla Firefox** | ⚠️ Speech Fallback | ✅ Supported | ✅ Supported | ⚠️ Experimental | ✅ Supported |

---

## 📱 Progressive Web App (PWA) Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (v9 or higher)

### Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/YAGAVI2006/women-safety.git

# 2. Navigate to project directory
cd women-safety

# 3. Install dependencies
npm install

# 4. Start local development server
npm run dev
```

The app will be available at `http://localhost:5173/`.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, HTML5, Vanilla CSS3 (Glassmorphism design system)
- **Build Tool**: Vite 8
- **Icons**: Lucide React
- **Mapping**: Leaflet.js & React Leaflet
- **Browser APIs**: Web Speech API, Web Audio API, Geolocation API, Web Bluetooth Protocol

---

## 🔒 Security & Privacy

- All location links generated use client-side security tokens and configurable expiration times.
- Background listening runs strictly on local browser Web Speech engines without external audio data storage.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
