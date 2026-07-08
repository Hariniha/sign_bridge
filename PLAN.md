# SignBridge Plan

## 1. App Purpose and Target Users
SignBridge is a real-time communication web app that helps deaf and hard-of-hearing individuals communicate smoothly with hearing people in everyday settings. It is designed for situations where speed, clarity, and accessibility matter, such as banks, hospitals, shops, classrooms, service counters, and public-facing support desks.

The app supports two-way communication in a single shared session:
- Deaf or hard-of-hearing users can sign to the webcam and have their signs converted into readable text and spoken audio.
- Hearing users can speak naturally and have their speech converted into large, highly readable captions.

The product should feel calm, trustworthy, and immediate, with a focus on reducing friction in real conversations.

## 2. Core User Flows


### a. Sign → Text/Speech
1. The user opens the camera view and grants webcam permission.
2. The app detects hand landmarks locally in the browser using client-side ML.
3. Recognized signs are converted into readable text in real time.
4. The text is added to the current session history.
5. If enabled, the app speaks the recognized text aloud using the browser speech synthesis engine.

### b. Speech → Text
1. A hearing participant activates microphone input.
2. The app listens using the native speech recognition API.
3. Spoken input is transcribed into large, readable captions.
4. The transcript is added to the current session history.
5. The caption view stays visually prominent so the conversation remains easy to follow.

### c. Practice Mode
1. The user opens a guided practice view.
2. The app presents a target sign or phrase to rehearse.
3. The camera detects the hand pose and compares the attempt against the expected sign pattern.
4. The app provides lightweight feedback on confidence, timing, or completion state.
5. Attempts are stored locally so the user can track progress over time.

### d. Session History
1. All sign and speech messages appear in a shared chronological timeline.
2. Both participants can review what has already been communicated in the current session.
3. Users can scroll back to re-read earlier utterances without leaving the conversation.
4. History remains local to the device unless explicitly cleared.

## 3. Page / Route List
This will be a single-page app with view switching rather than multi-route navigation.

Reasoning:
- The experience is centered on one live communication session.
- Switching between live conversation, practice, and history should feel immediate and not introduce route changes or full page transitions.
- A single-page structure reduces cognitive load and keeps the webcam/microphone state easier to preserve.

Planned views:
- Live Conversation View: primary screen for sign-to-text/speech and speech-to-text interaction.
- Practice Mode View: guided sign rehearsal with feedback.
- Session History View: scrollable timeline of the current conversation.
- Settings / Preferences Panel: local controls such as voice playback, caption sizing, and input permissions guidance.

## 4. High-Level Component Inventory

### App Shell
- `AppShell`: top-level layout that coordinates global view switching and persistent chrome.
- `TopBar`: compact header with app identity, current mode, and primary actions.
- `ViewSwitcher`: controls the active view without full route navigation.

### Conversation Features
- `LiveConversationView`: orchestrates the live sign and speech flows.
- `CameraPanel`: handles webcam preview, permission state, and sign detection surface.
- `TranscriptPanel`: displays recognized sign text and live speech captions.
- `CaptureControls`: start, pause, mute, and accessibility-related toggles.
- `SessionTimeline`: renders the shared conversation history.
- `UtteranceCard`: presents an individual message or caption in the timeline.

### Practice Features
- `PracticeModeView`: main practice workspace.
- `PracticePrompt`: shows the target sign, phrase, or lesson goal.
- `PracticeFeedback`: surfaces pass/fail state, confidence, and correction hints.
- `PracticeAttemptList`: displays recent attempts and outcomes.

### Media and Accessibility
- `SpeechOutputController`: wraps text-to-speech behavior.
- `SpeechInputController`: manages speech recognition lifecycle and error states.
- `HandModelLoader`: lazy-loads ML assets and reports readiness.
- `AccessibilitySettingsPanel`: controls caption size, contrast-safe presentation, and audio feedback toggles.

### Shared UI
- `Button`, `IconButton`, `Panel`, `Badge`, `EmptyState`, `Modal`, `Toast`: reusable presentation primitives built on shared design tokens.
- `StatusPill`: compact state indicator for listening, loading, permission blocked, or ready states.

## 5. Local Data Model
All persistent client-side state will live in memory first and sync to `localStorage` for session continuity.

### Session
A session represents one communication event between participants.

```ts
session = {
  id: string,
  startedAt: string,
  updatedAt: string,
  mode: 'live' | 'practice',
  participants: {
    signer?: { label: string },
    listener?: { label: string }
  },
  settings: {
    speechEnabled: boolean,
    captionsEnabled: boolean,
    captionScale: 'sm' | 'md' | 'lg',
    voiceName?: string
  },
  messages: Utterance[],
  practiceAttempts: PracticeAttempt[]
}
```

### Message / Utterance
A single item in the conversation timeline.

```ts
utterance = {
  id: string,
  sessionId: string,
  source: 'sign' | 'speech' | 'system',
  text: string,
  createdAt: string,
  confidence?: number,
  spoken?: boolean,
  metadata?: {
    language?: string,
    model?: string,
    interim?: boolean
  }
}
```

### Practice Attempt
A single practice event captured in Practice Mode.

```ts
practiceAttempt = {
  id: string,
  sessionId: string,
  promptId: string,
  promptLabel: string,
  createdAt: string,
  result: 'success' | 'partial' | 'retry',
  confidence?: number,
  durationMs?: number,
  notes?: string
}
```

### Storage Shape
Expected localStorage keys:
- `signbridge.activeSession`
- `signbridge.sessions`
- `signbridge.practiceProgress`
- `signbridge.userPreferences`

## 6. Known Technical Risks and Mitigations

- SpeechRecognition browser support is inconsistent, especially across browsers and platforms. Mitigation: detect support at runtime, provide a clear fallback message, and keep the sign-to-text flow usable even when speech input is unavailable.
- Webcam permission denial or device absence can block sign detection. Mitigation: show a permission-aware empty state, include setup instructions, and allow the rest of the app to remain usable.
- Hand landmark and sign model loading can be slow on first use. Mitigation: lazy-load the model only when needed, show a loading state with progress messaging, and cache readiness in app state.
- Real-time inference may feel laggy on lower-end devices. Mitigation: throttle processing, reduce frame work when the tab is hidden, and avoid unnecessary React re-renders.
- Speech synthesis voices vary by browser and OS. Mitigation: enumerate available voices at runtime, choose a sensible default, and allow users to disable spoken output.
- LocalStorage size is limited and synchronous writes can become expensive if overused. Mitigation: store only compact session data, prune old history when appropriate, and batch persistence updates.
- Accessibility risks exist if live captions, camera controls, or practice feedback are not keyboard and screen-reader friendly. Mitigation: use semantic structure, visible focus states, ARIA labels where needed, and strong contrast from shared design tokens.
