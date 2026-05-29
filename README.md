# 👁️ VisionDesk AI

> **Control Your Workspace With Eyes And Gestures**

VisionDesk AI is a futuristic, frontend-only Human-Computer Interaction (HCI) platform built with Angular 20. It simulates an Apple Vision Pro-style spatial computing environment entirely in the browser, using standard web cameras and microphones.

## ✨ Features

*   **Eye Tracking (MediaPipe Face Mesh):** Look at dashboard cards to highlight and select them automatically using advanced landmark tracking.
*   **Hand Gesture Control (MediaPipe Hands):** Swipe to navigate slides, use an open palm to start, or a closed fist to pause.
*   **Voice Commands (Web Speech API):** Say "Start Presentation" or "Enable Dark Mode" to interact hands-free.
*   **Glassmorphism Spatial UI:** Premium, modern, dark-themed interface built entirely with Tailwind CSS.
*   **Next-Gen Angular Architecture:** Built purely with Standalone Components, Angular Signals for state management (zero RxJS overhead for UI sync), and `OnPush` change detection yielding 60 FPS performance.

## 🚀 Tech Stack

*   **Framework:** Angular 20 (Signals, Control Flow, Standalone)
*   **Computer Vision:** Google MediaPipe (Tasks Vision WASM)
*   **Styling:** Tailwind CSS + Custom SCSS (Glassmorphism)
*   **Native APIs:** MediaDevices API, Web Speech API

## 🛠️ Installation & Setup

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/visiondesk-ai.git
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    ng serve
    ```
4.  Navigate to `http://localhost:4200` and grant Camera & Microphone permissions.

## 🎥 LinkedIn Demo Video Script Idea

**[0:00 - 0:05] Hook:** Show yourself sitting back, hands away from the keyboard. The screen shows the futuristic VisionDesk AI dashboard.
**[0:05 - 0:15] Eye Tracking:** "I built a purely frontend Angular 20 app that lets me control my screen with my eyes." (Show the UI highlighting cards as your eyes dart around).
**[0:15 - 0:25] Hand Gestures:** "Need to give a presentation?" (Swipe right in the air, the screen shifts to a presentation slide). "All powered by MediaPipe running at 60 FPS in the browser."
**[0:25 - 0:35] Voice & Architecture:** "Switch to Dark Mode." (Screen changes). "Built entirely with Angular Signals, Standalone components, and Tailwind. No backend required."
**[0:35 - 0:40] Call to Action:** "Check out the repo in the comments below!"

---
*Built by [Your Name] - Senior Frontend Architect & CV Enthusiast*