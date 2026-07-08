# SignBridge — Phase-by-Phase Build Prompts for Copilot

Copy each phase as a separate prompt into Copilot, in order. Wait for one phase to be complete and working before moving to the next. Every phase prompt below repeats the core constraints so Copilot never drifts from them, even in a fresh session.

---

## MASTER CONSTRAINTS (paste this once at the start of your Copilot session, before Phase 0)

```
You are building "SignBridge," a real-time sign-language communication web app.

STACK & ARCHITECTURE
- Vite + React.js only. Functional components and hooks only. No class components.
- 100% frontend. No backend, no database, no authentication, no server-side code, no API keys requiring a server.
- Use TensorFlow.js + MediaPipe Hands (via @mediapipe/hands or @tensorflow-models/hand-pose-detection) for hand landmark detection, running entirely client-side.
- Use the native Web Speech API (SpeechRecognition and speechSynthesis) for speech-to-text and text-to-speech. No third-party speech backend.
- Use GSAP for animations and transitions.
- Use Heroicons (outline and solid sets) for all icons. No other icon library. No emojis anywhere, ever.
- Persist any local data (session history, practice progress) using localStorage only. No IndexedDB unless explicitly asked later.

CODE QUALITY
- Clean, scalable folder structure (features grouped by domain, not by file type dump).
- Reusable, well-named components. Each component does one job.
- Well-commented code: explain "why," not just "what."
- Production-ready: no console.log left in, no dead code, no unused imports.
- Fully responsive: desktop, tablet, mobile. Mobile-first CSS approach.
- Accessible: semantic HTML, ARIA labels where needed, visible focus states, sufficient color contrast, keyboard navigability.
- Performance-conscious: lazy-load heavy ML models, avoid unnecessary re-renders, memoize where it matters.

DESIGN LANGUAGE (STRICT — do not deviate)
- Premium, elegant, minimal. Inspired by Apple, Linear, and Notion — but original, not a copy.
- NO gradients anywhere.
- NO bright blue, purple, pink, or neon colors.
- Use a unique, restrained, professional solid-color palette (we will define exact hex values in Phase 1).
- Consistent spacing scale, consistent typography scale, consistent border-radius values, consistent shadow depths — defined once as design tokens and reused everywhere, never improvised per-component.
- Subtle hover states and smooth transitions only — nothing flashy, nothing bouncy, nothing that feels like a template.
- No generic "dashboard-with-sidebar-and-4-stat-cards" layout. No stock AI-generated look.
- Every screen must feel deliberately designed, not assembled from defaults.

Confirm you understand these constraints before we begin Phase 0.
```

---

## PHASE 0 — Planning & Requirements Lock

```
Before writing any code, produce a short planning document (as a markdown file in the project root called PLAN.md) covering:

1. App purpose and target users (deaf/hard-of-hearing individuals and the hearing people they communicate with, in settings like banks, hospitals, shops, classrooms).
2. Core user flows:
   a. Sign → Text/Speech: user signs into webcam, app displays recognized text and speaks it aloud.
   b. Speech → Text: hearing person speaks, app transcribes into large readable captions.
   c. Practice Mode: user learns and rehearses signs with feedback.
   d. Session History: both parties can scroll back through what was communicated in the current session.
3. Page/route list (this is a single-page app with view-switching, not multi-route, unless you decide routing improves UX — justify the choice).
4. Component inventory at a high level (do not write code yet, just name and describe each planned component).
5. Data model for local state (what shape does a "session," a "message/utterance," and a "practice attempt" take in memory/localStorage).
6. Known technical risks (e.g., browser support for SpeechRecognition, webcam permission handling, model load time) and a mitigation note for each.

Output only PLAN.md. Do not scaffold the project yet.
```

---

## PHASE 1 — Project Setup, Folder Structure & Design Tokens

```
Scaffold the Vite + React project and establish the design foundation.

1. Initialize a Vite + React project (JavaScript, not TypeScript, unless I tell you otherwise).
2. Install and configure: gsap, @heroicons/react, @tensorflow-models/hand-pose-detection (or @mediapipe/hands), @tensorflow/tfjs.
3. Create this folder structure under src/:
   - assets/           (static images, sounds if any — no stock photos, keep minimal)
   - components/       (shared, reusable UI: Button, Card, Modal, IconButton, Loader, etc.)
   - features/
     - sign-to-text/   (webcam capture, hand detection, gesture classification, output display)
     - speech-to-text/ (mic capture, transcription, caption display)
     - practice/       (learning mode components)
     - history/        (session log components)
   - layouts/          (AppShell, Header, Footer, PageContainer)
   - hooks/            (custom hooks: useWebcam, useSpeechRecognition, useGestureRecognizer, useLocalStorage)
   - context/           (SessionContext or similar app-wide state, using React Context + useReducer — no Redux)
   - styles/           (design tokens: colors.css, typography.css, spacing.css, shadows.css, globals.css)
   - utils/            (pure helper functions, e.g., gesture-matching math, formatters)
   - constants/        (sign vocabulary list, phrase categories, config values)

4. Define design tokens as CSS custom properties in styles/:
   - A solid, professional, non-blue/purple/pink/neon color palette. Propose a specific palette (e.g., warm neutral base with a single muted accent such as deep forest green, burnt terracotta, or ink navy-black — pick ONE considered direction and justify it in a comment block at the top of colors.css). Include: background, surface, surface-elevated, border, text-primary, text-secondary, text-muted, accent, accent-hover, success, warning, danger — all as solid hex values, no gradients.
   - Typography scale (font family choice — a refined system font stack or a single licensed-free serif/sans pairing for headings vs body — plus a modular type scale from small caption text up to hero heading).
   - Spacing scale (4px or 8px base unit, exposed as CSS variables).
   - Border-radius scale (e.g., sm/md/lg/xl values, used consistently — no ad hoc radius values in components).
   - Shadow scale (2–3 subtle elevation levels, no heavy drop shadows).

5. Set up globals.css with resets, base typography application, and utility classes only where genuinely reusable (avoid a giant untyped utility-class soup).

Do not build any feature UI yet. Output: working empty app shell that runs with `npm run dev`, showing only a placeholder page confirming the design tokens are wired up correctly (e.g., a small style-guide preview page showing color swatches, type scale, and button states).
```

---

## PHASE 2 — App Shell, Navigation & Core Layout

```
Build the persistent application shell.

1. Header component: app name/logotype (typographic, no gradient, no emoji), and navigation between the four main views (Sign-to-Text, Speech-to-Text, Practice, History). On desktop this can be a horizontal nav; on tablet/mobile, collapse into a minimal menu (use a Heroicons Bars3Icon / XMarkIcon toggle, animated open/close with GSAP — a simple height or opacity transition, not a flashy effect).
2. Footer component: minimal, small text, maybe a short tagline and nothing else. No filler links.
3. AppShell/PageContainer layout: consistent max-width, consistent horizontal padding at each breakpoint, consistent vertical rhythm between sections.
4. View-switching mechanism: use simple state-based conditional rendering or React Router (your call — if you use React Router, keep it purely client-side, no server routing config needed since this is a static SPA). Justify your choice briefly in a comment.
5. Add a subtle page-transition animation with GSAP when switching between the four main views (e.g., fade + slight vertical shift, under 300ms, easing that feels calm, not bouncy).
6. Ensure keyboard users can tab through nav items in a logical order and see a visible focus ring styled with our design tokens (not the browser default blue outline).

Test responsiveness at three breakpoints: mobile (~375px), tablet (~768px), desktop (~1280px+). Output: a navigable shell with four empty placeholder views, fully responsive, no feature logic yet.
```

---

## PHASE 3 — Landing / Home View

```
Build the landing view users see first (before choosing a mode).

1. A calm, confident hero section: short headline (what SignBridge does, in one sentence), one-line supporting description, and a primary call-to-action button pointing to Sign-to-Text mode, plus a secondary link to Practice Mode. No stock illustration — if imagery is wanted, use simple geometric SVG shapes or an abstract hand-landmark motif drawn in SVG, styled with our token colors only.
2. Below the hero, four cards (Sign-to-Text, Speech-to-Text, Practice, History) each with: a Heroicon, a short title, one-sentence description, and a subtle hover elevation change (shadow token shift, not a scale/gradient effect). Clicking a card navigates to that view.
3. A short "How it works" section: 3-step explanation (e.g., "1. Choose a mode 2. Grant camera/mic access 3. Communicate in real time") laid out horizontally on desktop, stacked on mobile.
4. Use GSAP to animate elements into view on load/scroll (fade-up, staggered by ~80–120ms per element) — subtle, once, not looping, and respecting prefers-reduced-motion (skip or shorten animation if the user has that OS setting enabled).

Output: a polished, complete landing view. No placeholder lorem ipsum — write real, concise copy appropriate to the product.
```

---

## PHASE 4 — Webcam Capture & Hand Landmark Detection (Core Engine, Part 1)

```
Build the foundational computer-vision layer used by Sign-to-Text mode.

1. Create a useWebcam custom hook: requests camera permission, attaches the stream to a <video> element, handles permission-denied and no-camera-found states gracefully with clear on-screen guidance (not a raw browser error).
2. Create a useHandLandmarker (or useGestureRecognizer) custom hook that:
   - Lazily loads the TensorFlow.js hand-pose-detection model (or MediaPipe Hands) only when Sign-to-Text mode is opened, not on initial app load — show a clear, calm loading state with a short explanatory message while the model downloads/initializes.
   - Runs detection on each video frame (throttle to a sensible rate, e.g., ~15–20fps, to protect performance and battery).
   - Exposes the current hand landmark coordinates to the consuming component.
3. Build a WebcamView component: shows the live video feed inside a clean, rounded, bordered frame (using our design tokens, not a raw unstyled <video>), with an overlay canvas drawing the detected hand landmarks as small dots/lines (subtle, in the accent color, not a busy debug-style overlay — this should look intentional, like a refined AR guide, not a developer console).
4. Handle and clearly communicate all edge/error states: camera permission denied, no camera detected, model failed to load, browser unsupported. Each state gets its own calm, non-technical message and a suggested next step (e.g., "Please allow camera access in your browser settings and refresh").

Output: a working Sign-to-Text view that shows the live webcam feed with real-time hand landmark overlay. No gesture classification into words yet — that's Phase 5.
```

---

## PHASE 5 — Gesture Classification & Sign Vocabulary

```
Build the logic that turns hand landmarks into recognized words/phrases.

1. In constants/, define a starter sign vocabulary of 20–30 entries (common greetings, numbers 0–10, a handful of emergency/everyday phrases like "help," "thank you," "yes," "no," "water," "bathroom"). For each entry, store a reference landmark pattern (you may need me to help capture reference samples — note this clearly as a TODO/dependency rather than inventing fake data silently).
2. Build a gesture-matching utility (utils/gestureMatcher.js) that compares live landmark coordinates against the reference vocabulary using a simple, explainable distance metric (e.g., normalized Euclidean distance across key landmark points, or a k-NN approach) — no need for a full custom-trained neural net; keep this pragmatic and explainable in comments.
3. Add a confidence threshold and a short "hold" requirement (e.g., gesture must match for ~500ms) before accepting a match, to avoid flickering/false positives.
4. Display the recognized word/phrase prominently below or beside the webcam view, in large, legible type, with a brief fade/scale-in animation via GSAP when a new match is confirmed.
5. Maintain an in-memory running transcript of recognized signs for the current session (this feeds Phase 8's history feature).

Output: Sign-to-Text mode can recognize at least the starter vocabulary in real time and display it as text, with visibly reasonable accuracy and no jitter.
```

---

## PHASE 6 — Text-to-Speech Output

```
Add spoken output to Sign-to-Text mode.

1. Create a useSpeechSynthesis hook wrapping the Web Speech API's speechSynthesis, exposing a simple speak(text) function and isSpeaking state.
2. When a sign is confidently recognized (from Phase 5), automatically speak it aloud, and also show it as text (do not require a separate button press for the core flow, but do provide a mute/unmute icon toggle using Heroicons SpeakerWaveIcon / SpeakerXMarkIcon in case the user wants text-only).
3. Allow the user to choose voice/rate/pitch from available system voices via a small, unobtrusive settings popover (not a cluttered settings page) — keep this optional and tucked away, not front-and-center.
4. Handle the case where speechSynthesis is unsupported gracefully (fall back to text-only silently, with a small note in the UI rather than a broken button).

Output: Sign-to-Text mode now both displays and speaks recognized signs, with an accessible mute control.
```

---

## PHASE 7 — Speech-to-Text Mode (Reverse Direction)

```
Build the Speech-to-Text view for the hearing participant.

1. Create a useSpeechRecognition hook wrapping the Web Speech API's SpeechRecognition (with webkitSpeechRecognition fallback), exposing start/stop, interim transcript, final transcript, and error states (no-speech timeout, permission denied, unsupported browser).
2. Build a CaptionDisplay component: very large, high-contrast, easy-to-read text (this is for a deaf/hard-of-hearing user to read at a glance, so legibility is the top priority — test at large viewing distances, generous line-height, no decorative typography here).
3. Add a clear start/stop listening control (Heroicons MicrophoneIcon, with a subtle pulsing indicator via GSAP while actively listening — pulse should be calm, not alarming; respect prefers-reduced-motion).
4. Append finalized utterances to the same running session transcript used in Phase 5, tagged by direction (e.g., "spoken" vs "signed") so History (Phase 9) can distinguish who said what.
5. Handle unsupported-browser state clearly (e.g., Firefox has limited SpeechRecognition support) with an honest, calm message rather than a silent failure.

Output: a fully working Speech-to-Text view, legible and reliable, feeding into the shared session transcript.
```

---

## PHASE 8 — Practice Mode

```
Build the learning/practice experience.

1. Practice view lists the starter sign vocabulary (from Phase 5) as a browsable grid of cards (icon or simple illustrative reference image/diagram per sign, name, short usage note).
2. Selecting a sign opens a practice screen: shows a simple visual reference for the sign (illustration, or a short instructional description if no reference image exists yet — do not fabricate visual assets that don't exist; note clearly if a placeholder is needed), activates the webcam, and uses the same gesture-matching engine from Phase 5 to give real-time feedback: "Not quite" / "Getting there" / "Correct" states, styled calmly (no harsh red error color — use our warning/success tokens tastefully).
3. Track simple local progress per sign (attempts, last success) in localStorage via a useLocalStorage hook, and show a subtle progress indicator per vocabulary card (e.g., a small dot or thin progress bar, not a gamified badge system — keep tone premium/calm, not game-like).
4. Add a "reset progress" action, clearly confirmed before executing (simple confirm dialog/modal, styled consistently, not a browser-native confirm()).

Output: a working Practice Mode that reuses the Phase 5 engine, with legible feedback and persisted progress.
```

---

## PHASE 9 — Session History

```
Build the shared conversation history view.

1. History view displays the running session transcript (built up across Phases 5 and 7): each entry shows direction (signed vs spoken), the recognized text, and a timestamp, in a clean, chat-log-style layout (align signed entries one way, spoken entries the other, similar to a messaging UI, but restrained — no bubble gradients, no chat-app cliché styling; keep it typographically clean, closer to a transcript than a messenger app).
2. Add the ability to clear the session history (with confirmation modal, consistent with Phase 8's pattern).
3. Add an export option: download the current session transcript as a plain text or simple formatted file (e.g., .txt) using a client-side Blob download — no backend involved. If you want PDF export as a stretch goal, note it clearly as optional/Phase 9b rather than blocking the core deliverable.
4. Persist the session transcript in localStorage so a page refresh doesn't lose the conversation (with a clear "start new session" action to intentionally clear it).

Output: a working, exportable, persisted session history view.
```

---

## PHASE 10 — Global Polish: Animation, Accessibility & Responsiveness Pass

```
Do a dedicated polish pass across the entire app — do not add new features in this phase.

1. Animation audit: review every GSAP animation added so far. Ensure consistent easing curves and durations across the app (define these as shared constants in a gsapConfig.js file and reuse them, rather than hardcoding ad hoc values per component). Confirm every animation respects prefers-reduced-motion.
2. Accessibility audit:
   - Every interactive element reachable and operable by keyboard.
   - Every icon-only button has an aria-label.
   - Color contrast meets WCAG AA at minimum for all text/background combinations in our token palette (adjust tokens if any combination fails, rather than patching individual components).
   - Live regions (aria-live="polite") on the recognized-text and caption displays so screen readers announce updates appropriately.
   - Form/interactive controls have visible, non-default focus states everywhere, consistently styled.
3. Responsiveness audit: re-test all four views plus landing at mobile (375px), small tablet (600px), tablet (768px), laptop (1024px), and large desktop (1440px+). Fix any overflow, cramped touch targets (minimum 44x44px tappable area), or awkward line-wrapping.
4. Performance audit: confirm the ML model only loads when Sign-to-Text or Practice mode is actually opened (lazy-loaded), confirm no unnecessary re-renders during webcam frame processing (use React.memo / useCallback / useMemo appropriately), and confirm video/canvas elements are properly cleaned up (streams stopped, animation frames cancelled) when a user navigates away from a camera-using view.

Output: no new features — a demonstrably more polished, accessible, and performant version of the same app.
```

---

## PHASE 11 — Final QA & Deployment

```
Prepare SignBridge for submission/deployment.

1. Cross-browser check: confirm behavior in Chrome and Edge (best Web Speech API + MediaPipe support); explicitly document any known limitations in Firefox/Safari (e.g., SpeechRecognition support gaps) in the README rather than silently failing.
2. Write a complete README.md covering: project overview, problem statement, key features, tech stack, local setup instructions (clone, npm install, npm run dev), browser/permission requirements (camera/mic access needed), known limitations, and future improvement ideas.
3. Add a simple ErrorBoundary component wrapping the app so any unexpected runtime error shows a calm fallback screen instead of a blank white page or raw stack trace.
4. Run a production build (`npm run build`) and verify the output in `npm run preview` — confirm no console errors, no broken asset paths, and that the ML model still loads correctly from the built/static output.
5. Deploy as a static site to Vercel or Netlify (no backend/server config needed — pure static hosting). Confirm the deployed live URL works end-to-end: webcam permission prompt appears, gesture recognition works, speech recognition works, practice mode works, history persists and exports correctly.
6. Prepare the final submission checklist matching the competition requirements: live demo link, Git repository link (clean commit history, sensible .gitignore excluding node_modules/dist), and confirm README doubles as the required project documentation (overview, setup instructions, team member details section, references/attributions for TensorFlow.js, MediaPipe, Heroicons, GSAP).

Output: a deployed, working, documented, submission-ready SignBridge application.
```

---

### Notes for you (not part of the Copilot prompt)
- Reference landmark data for the sign vocabulary (Phase 5) is the one piece Copilot cannot invent responsibly — you'll likely need to either record your own team's sample gestures during development or source an existing open dataset with proper attribution, since fabricated "reference" data would just produce a non-functional classifier.
- Consider capturing 2–3 short demo clips of each core flow (sign→speech, speech→captions, practice mode feedback) early, in case live webcam demos are risky in front of judges due to lighting/connectivity.
- Keep PLAN.md and README.md updated as you go — judges reward documentation quality directly (10% Impact criterion plus "Bonus: strong documentation").
