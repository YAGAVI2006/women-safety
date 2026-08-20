# 🏗️ AURA Safety Architecture Overview

AURA Safety is built as a pure Vanilla JavaScript Single-Page Application (SPA) leveraging browser APIs for zero-dependency real-time security.

## Core Component Modules

```mermaid
graph TD
  A[AURA Safety Engine] --> B[Emergency SOS Module]
  A --> C[Fake Call Generator]
  A --> D[Live Location & Map]
  A --> E[AI Unsafe Area Risk Engine]
  A --> F[Voice Activation Engine]
  A --> G[Smart Wearable Hub]

  B --> |Web Audio API| H[Modulated Siren Oscillator]
  C --> |SpeechSynthesis API| I[Voice Script Reader]
  D --> |Leaflet.js & Geolocation| J[Live Tracking Map]
  F --> |Web Speech API| K[Ambient Keyword Listener]
  G --> |Web Bluetooth BLE| L[Heart Rate & Panic Telemetry]
```

## System Standards
- **DOM Engine**: Pure Vanilla JS event delegation
- **UI System**: CSS Glassmorphism with CSS Custom Properties
- **Offline Storage**: LocalStorage & PWA Service Worker caching
