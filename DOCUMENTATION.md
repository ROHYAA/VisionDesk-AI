# 👁️ VisionDesk AI - Architectural Documentation

**VisionDesk AI** is a production-quality, frontend-only Human-Computer Interaction (HCI) platform. It demonstrates the future of spatial computing in the browser by combining Angular 20's reactive architecture with real-time Computer Vision.

## 🚀 Tech Stack

- **Framework:** Angular 20 (Standalone Components, Signals, OnPush Change Detection)
- **Computer Vision:** Google MediaPipe Tasks Vision (WASM, WebGL accelerated)
- **Styling:** Tailwind CSS (Custom Glassmorphism, SCSS animations)
- **Data Visualization:** ApexCharts (Dark theme, real-time reactive)
- **Native APIs:** WebRTC (MediaDevices), Web Speech API

---

## 🧠 Core HCI Mechanisms

### 1. Spatial Virtual Cursor
Instead of relying on a physical mouse, the application orchestrates a single `cursorX` and `cursorY` coordinate system via an Angular `VisionStore` Signal. 
- A holographic neon orb continuously tracks to these coordinates.
- **Hit-Testing:** The DOM is evaluated 60 times a second using `document.elementFromPoint()` to determine exactly which interactive element the user is targeting.

### 2. Eye Tracking & Focus Clicks
- **Engine:** `FaceLandmarker` (MediaPipe) maps 478 3D facial landmarks.
- **Logic:** The tip of the Iris (Landmark 468) is projected onto the screen's 2D plane. 
- **Action:** If the user stares at a clickable element for **1.5 seconds**, an SVG focus ring completes its animation and programmatically triggers a native DOM `.click()` event on the target.

### 3. Hand Gestures & Air Pinch
- **Engine:** `GestureRecognizer` (MediaPipe) tracks 21 3D hand landmarks and classifies hand shapes.
- **Cursor Control:** The tip of the index finger (Landmark 8) takes over the virtual cursor coordinates.
- **Action:** Forming a `Closed_Fist` simulates a mouse click. A custom debouncing algorithm prevents rapid spam-clicking while the fist remains closed.

### 4. Voice Commands
- **Engine:** Web Speech API (`webkitSpeechRecognition`).
- **Action:** Runs continuously in the background, listening for commands (e.g., "Open Dashboard", "Dark Mode", "Start Presentation") and dispatches routing/state updates via the Signal store.

---

## 🪄 Advanced UI/UX Features

### Holographic Virtual Hover
Because standard CSS `:hover` states do not trigger without a physical mouse, the 60 FPS animation loop detects elements under the spatial cursor and dynamically injects a `.virtual-hover` CSS class. This applies an Apple Vision Pro-style 3D lift, scaling effect, and cyan neon glow to the targeted card.

### Auto Edge-Scrolling
When the spatial cursor (driven by eyes or hands) enters the top or bottom 120 pixels of the workspace, the dashboard automatically calculates the delta and smooth-scrolls at ~720 pixels per second.

### Mission Control Radar Centerpiece
A pure CSS-animated rotating radar grid sits at the center of the dashboard, overlaying a custom-filtered (`sepia`, `hue-rotate`, `contrast`) webcam feed to mimic the Iron Man JARVIS / Cyberpunk 2077 aesthetic.

---

## 🏗️ State Management Architecture

The project avoids heavy RxJS observables for UI state, relying entirely on **Angular Signals** (`@angular/core`).
- **`VisionStore`:** A centralized, injectable service holding the `AppState` (FPS, Camera Status, Cursor Coordinates, Gesture Confidence).
- **Performance:** Using Signals in combination with `ChangeDetectionStrategy.OnPush` ensures that the high-frequency 60 FPS webcam tracking loop updates the UI flawlessly without triggering massive component tree re-renders. 

---

*Designed and Architected as a showcase of modern Web AI capabilities.*