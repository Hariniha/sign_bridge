# SignBridge

SignBridge is a client-side communication tool for deaf and hard-of-hearing users and the hearing people they interact with. It combines webcam-based hand tracking, speech recognition, caption display, and lightweight practice feedback in a calm, single-page experience.

## Overview

The app is built for real-world conversations in places such as banks, hospitals, shops, classrooms, and support desks. Users can:

- switch between sign-to-text, speech-to-text, practice, and history views
- keep the experience local to the browser with localStorage persistence
- review the current session transcript in one shared timeline
- use a calm, accessible UI designed for steady communication rather than flashy interaction

## Key features

- Sign-to-Text: webcam-based hand tracking with a lightweight local gesture-matching flow
- Speech-to-Text: live captions from the browser speech recognition API
- Practice Mode: starter vocabulary cards with local progress tracking and feedback
- Session History: persisted transcript history with export and reset options

## Tech stack

- Vite + React
- GSAP for motion
- Heroicons for interface icons
- MediaPipe Hands via @mediapipe/hands
- TensorFlow.js for client-side ML support
- Web Speech API for speech recognition and synthesis

## Local setup

1. Clone the repository.
2. Install dependencies:
   - npm install
3. Start the local dev server:
   - npm run dev
4. Open the Vite URL shown in the terminal.

## Browser and permission requirements

SignBridge uses your device camera and microphone when those modes are active. The app requires:

- a modern Chromium-based browser for the most reliable speech recognition experience
- camera and microphone permission grants for the relevant modes
- a secure context such as localhost or HTTPS for camera access

## Known limitations

- Speech recognition support varies by browser and platform, so Chrome or Edge is recommended.
- The starter gesture vocabulary is intentionally lightweight and should be refined with real reference samples for production-grade recognition accuracy.
- The current implementation prioritizes a polished, accessible experience over full-scale sign-language model training.

## Future improvements

- capture and store real reference landmark samples for a larger vocabulary
- refine gesture matching with more robust normalization and template tuning
- add richer practice guidance and better onboarding for first-time users

## Team / attribution

- Built as a frontend-only prototype for accessible communication.
- Acknowledgements: TensorFlow.js, MediaPipe, Heroicons, and GSAP.
