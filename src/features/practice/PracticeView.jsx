import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AcademicCapIcon,
  ArrowPathIcon,
  CameraIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  HandRaisedIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { Button } from '../../components/Button.jsx'
import { Card } from '../../components/Card.jsx'
import { Loader } from '../../components/Loader.jsx'
import { SIGN_VOCABULARY } from '../../constants/index.js'
import { formatTimeStamp } from '../../utils/formatters.js'
import { useGestureRecognizer } from '../../hooks/useGestureRecognizer.js'
import { useHandLandmarker } from '../../hooks/useHandLandmarker.js'
import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import { useWebcam } from '../../hooks/useWebcam.js'
import '../sign-to-text/sign-to-text.css'
import './practice.css'

const PRACTICE_STORAGE_KEY = 'signbridge.practice-progress'
const EMPTY_PROGRESS = { attempts: 0, successes: 0, lastSuccessAt: null }
const CONFIDENCE_THRESHOLD = 0.84

function getCategoryLabel(category) {
  switch (category) {
    case 'greeting':
      return 'Greeting'
    case 'response':
      return 'Response'
    case 'urgent':
      return 'Urgent'
    case 'everyday':
      return 'Everyday'
    case 'numbers':
      return 'Number'
    default:
      return 'Practice'
  }
}

function getPracticeCue(entry) {
  switch (entry.category) {
    case 'greeting':
      return 'Keep the movement calm and readable. Start with a steady, open hand and hold the shape long enough to recognize.'
    case 'response':
      return 'Use a compact, simple motion. The goal here is a clear, repeatable hand shape rather than speed.'
    case 'urgent':
      return 'Make the sign deliberate and easy to spot. Urgent signs should feel confident, but not rushed.'
    case 'numbers':
      return 'Show the number cleanly and keep the fingers separated enough for the camera to read the shape.'
    default:
      return 'Mirror the reference cue and hold the pose steady for a short beat so the tracker can settle.'
  }
}

function getFormattedLastSuccess(lastSuccessAt) {
  if (!lastSuccessAt) {
    return 'No successful hold yet'
  }

  return `Last success ${formatTimeStamp(lastSuccessAt)}`
}

function getProgressScore(progress) {
  const attemptScore = Math.min(progress.attempts, 8) * 8
  const successScore = Math.min(progress.successes, 3) * 18

  return Math.min(100, attemptScore + successScore)
}

function getFeedbackState({ webcamStatus, handStatus, hands, selectedEntry, bestMatch, confirmedMatch }) {
  if (webcamStatus !== 'ready') {
    return {
      tone: 'idle',
      icon: CameraIcon,
      label: 'Getting set up',
      message: 'Allow camera access so the practice lane can begin tracking your hands locally.',
    }
  }

  if (handStatus !== 'ready') {
    return {
      tone: 'idle',
      icon: AcademicCapIcon,
      label: 'Loading tracker',
      message: 'The hand model is still starting. Once it is ready, the feedback lane will respond live.',
    }
  }

  if (!hands.length) {
    return {
      tone: 'getting-there',
      icon: HandRaisedIcon,
      label: 'Getting there',
      message: 'Bring one hand into frame and match the reference cue before holding the pose steady.',
    }
  }

  if (!selectedEntry.referenceLandmarks) {
    return {
      tone: 'not-quite',
      icon: ExclamationTriangleIcon,
      label: 'Not quite',
      message: 'This starter sign still needs a captured reference sample. Use the cue and log practice attempts for now.',
    }
  }

  if (confirmedMatch?.gestureId === selectedEntry.id) {
    return {
      tone: 'correct',
      icon: CheckCircleIcon,
      label: 'Correct',
      message: 'That hold stayed steady long enough to confirm. Repeat it a few times to build confidence.',
    }
  }

  if (bestMatch?.gestureId === selectedEntry.id && bestMatch.confidence >= CONFIDENCE_THRESHOLD) {
    return {
      tone: 'getting-there',
      icon: SparklesIcon,
      label: 'Getting there',
      message: `You are close. The current match is ${Math.round(bestMatch.confidence * 100)}% confident, so keep the pose still.`,
    }
  }

  return {
    tone: 'not-quite',
    icon: ExclamationTriangleIcon,
    label: 'Not quite',
    message: 'Adjust the hand shape or move it a little closer to the reference cue, then try again.',
  }
}

function ResetProgressModal({ open, onCancel, onConfirm }) {
  if (!open) {
    return null
  }

  return (
    <div className="practice-modal" role="presentation">
      <button type="button" className="practice-modal__backdrop" aria-label="Close reset dialog" onClick={onCancel} />
      <section className="practice-modal__panel" role="dialog" aria-modal="true" aria-labelledby="practice-reset-title">
        <h3 id="practice-reset-title">Reset practice progress?</h3>
        <p>
          This clears the local attempt and success history for every starter sign. Your vocabulary list stays intact.
        </p>
        <div className="practice-modal__actions">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button onClick={onConfirm}>Reset progress</Button>
        </div>
      </section>
    </div>
  )
}

export function PracticeView() {
  const [selectedGestureId, setSelectedGestureId] = useState(SIGN_VOCABULARY[0]?.id ?? '')
  const [practiceProgress, setPracticeProgress] = useLocalStorage(PRACTICE_STORAGE_KEY, {})
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const feedbackRef = useRef(null)
  const reducedMotionRef = useRef(false)

  const selectedEntry = useMemo(
    () => SIGN_VOCABULARY.find((entry) => entry.id === selectedGestureId) ?? SIGN_VOCABULARY[0],
    [selectedGestureId],
  )

  const selectedProgress = practiceProgress[selectedEntry.id] ?? EMPTY_PROGRESS

  const practiceVocabulary = useMemo(
    () => (selectedEntry.referenceLandmarks ? [selectedEntry] : []),
    [selectedEntry],
  )

  const { videoRef, videoElement, status: webcamStatus, error: webcamError, retry: retryWebcam } = useWebcam({ enabled: true })
  const { status: handStatus, error: handError, hands, retry: retryHands } = useHandLandmarker({
    enabled: webcamStatus === 'ready',
    videoElement,
  })

  const { bestMatch, confirmedMatch } = useGestureRecognizer({
    hands,
    vocabulary: practiceVocabulary,
    confidenceThreshold: CONFIDENCE_THRESHOLD,
    holdMs: 500,
    enabled: webcamStatus === 'ready' && handStatus === 'ready' && practiceVocabulary.length > 0,
  })

  const feedback = useMemo(
    () => getFeedbackState({ webcamStatus, handStatus, hands, selectedEntry, bestMatch, confirmedMatch }),
    [bestMatch, confirmedMatch, handStatus, hands, selectedEntry, webcamStatus],
  )

  const totalAttempts = useMemo(
    () => Object.values(practiceProgress).reduce((sum, progress) => sum + (progress.attempts ?? 0), 0),
    [practiceProgress],
  )

  const totalSuccesses = useMemo(
    () => Object.values(practiceProgress).reduce((sum, progress) => sum + (progress.successes ?? 0), 0),
    [practiceProgress],
  )

  const practicedSigns = useMemo(
    () => Object.values(practiceProgress).filter((progress) => (progress.attempts ?? 0) > 0).length,
    [practiceProgress],
  )

  useEffect(() => {
    reducedMotionRef.current =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useLayoutEffect(() => {
    if (!feedbackRef.current || reducedMotionRef.current) {
      return undefined
    }

    feedbackRef.current.animate(
      [
        { opacity: 0.4, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 220, easing: 'ease-out' },
    )

    return undefined
  }, [feedback.label, selectedEntry.id])

  const issue = webcamStatus !== 'ready'
    ? webcamError
    : handStatus !== 'ready' && handStatus !== 'idle'
      ? handError
      : null

  const resetProgress = () => {
    setPracticeProgress({})
    setResetDialogOpen(false)
  }

  const recordAttempt = () => {
    const now = new Date().toISOString()
    const isSuccessful = confirmedMatch?.gestureId === selectedEntry.id

    setPracticeProgress((current) => {
      const existing = current[selectedEntry.id] ?? EMPTY_PROGRESS

      return {
        ...current,
        [selectedEntry.id]: {
          attempts: existing.attempts + 1,
          successes: existing.successes + (isSuccessful ? 1 : 0),
          lastSuccessAt: isSuccessful ? now : existing.lastSuccessAt,
        },
      }
    })
  }

  return (
    <section className="practice-view">
      <div className="practice-intro">
        <p className="practice-kicker">Learn by repetition</p>
        <h2>Browse a starter vocabulary, then rehearse each sign with local camera feedback.</h2>
        <p>
          Practice Mode keeps the workflow calm and focused. Each card tracks your local attempts, and the active sign
          opens a guided practice lane that will use the gesture engine once captured reference samples are available.
        </p>
      </div>

      <div className="practice-overview" aria-label="Practice summary">
        <div className="practice-overview__stat">
          <strong>{SIGN_VOCABULARY.length}</strong>
          <span>starter signs</span>
        </div>
        <div className="practice-overview__stat">
          <strong>{practicedSigns}</strong>
          <span>signs practiced locally</span>
        </div>
        <div className="practice-overview__stat">
          <strong>{totalAttempts}</strong>
          <span>attempts recorded</span>
        </div>
        <div className="practice-overview__stat">
          <strong>{totalSuccesses}</strong>
          <span>successful holds</span>
        </div>
      </div>

      <div className="practice-layout">
        <div className="practice-library">
          <Card
            title="Vocabulary"
            description="Pick a sign to rehearse. Each card keeps a small local scorecard so progress stays visible."
          >
            <div className="practice-toolbar">
              <p>Every item stays local to this browser until you reset it.</p>
              <Button variant="secondary" onClick={() => setResetDialogOpen(true)}>
                <ArrowPathIcon aria-hidden="true" />
                Reset progress
              </Button>
            </div>

            <div className="practice-grid">
              {SIGN_VOCABULARY.map((entry) => {
                const entryProgress = practiceProgress[entry.id] ?? EMPTY_PROGRESS
                const isActive = entry.id === selectedEntry.id

                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`practice-card ${isActive ? 'practice-card--active' : ''}`}
                    onClick={() => setSelectedGestureId(entry.id)}
                  >
                    <div className="practice-card__header">
                      <div className="practice-card__title">
                        <strong>{entry.label}</strong>
                        <span>{getCategoryLabel(entry.category)}</span>
                      </div>
                      <span className="practice-card__badge">
                        {entry.sampleStatus === 'needs-capture' ? 'Sample pending' : 'Ready to match'}
                      </span>
                    </div>

                    <div className="practice-card__body">
                      <p>{entry.usageNote}</p>
                      <div className="practice-card__stats" aria-label={`${entry.label} practice summary`}>
                        <span className="practice-mini-stat">{entryProgress.attempts} attempts</span>
                        <span className="practice-mini-stat">{entryProgress.successes} successes</span>
                      </div>
                      <p>{getFormattedLastSuccess(entryProgress.lastSuccessAt)}</p>
                    </div>

                    <div className="practice-card__meter" aria-hidden="true">
                      <span style={{ width: `${getProgressScore(entryProgress)}%` }} />
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        <div className="practice-focus">
          <Card
            title={`Practice ${selectedEntry.label}`}
            description="The reference cue stays simple while the camera feedback stays honest about what it can and cannot confirm."
          >
            <div className="practice-session">
              <div className="practice-session__header">
                <h3>{selectedEntry.label}</h3>
                <p>
                  {getCategoryLabel(selectedEntry.category)} sign. {selectedEntry.sampleStatus === 'needs-capture' ? 'Captured samples are still pending.' : 'This sign is ready for live matching.'}
                </p>
              </div>

              <div className="practice-reference">
                <div className="practice-reference__diagram" aria-hidden="true">
                  <div className="practice-reference__hand">
                    <span className="practice-reference__thumb" />
                    <span className="practice-reference__finger practice-reference__finger--one" />
                    <span className="practice-reference__finger practice-reference__finger--two" />
                    <span className="practice-reference__finger practice-reference__finger--three" />
                    <span className="practice-reference__finger practice-reference__finger--four" />
                    <span className="practice-reference__finger practice-reference__finger--five" />
                    <span className="practice-reference__palm" />
                  </div>
                  <div className="practice-reference__caption">
                    <strong>{selectedEntry.label}</strong>
                    <span>Simple visual cue, no fabricated sample landmarks</span>
                  </div>
                </div>

                <div className="practice-cue">
                  <span className="practice-cue__label">How to practice</span>
                  <p>{getPracticeCue(selectedEntry)}</p>
                  <p className="practice-cue__note">
                    Local progress is stored in this browser only. If a reference sample is added later, the live matcher
                    will automatically begin confirming the correct hold.
                  </p>
                </div>
              </div>

              <div className="camera-shell">
                <video
                  ref={videoRef}
                  className="camera-shell__video"
                  autoPlay
                  muted
                  playsInline
                  aria-label="Practice camera preview"
                />

                <div className="camera-shell__topbar">
                  <span className={`camera-pill ${webcamStatus === 'ready' ? 'camera-pill--ready' : ''}`}>
                    <CameraIcon aria-hidden="true" />
                    {webcamStatus === 'ready' ? 'Camera ready' : 'Starting camera'}
                  </span>
                  <span className={`camera-pill ${handStatus === 'ready' ? 'camera-pill--ready' : ''}`}>
                    <ChartBarIcon aria-hidden="true" />
                    {handStatus === 'ready' ? 'Tracking hands' : 'Loading tracker'}
                  </span>
                </div>

                {webcamStatus === 'requesting' || handStatus === 'loading' ? (
                  <div className="camera-shell__banner" role="status" aria-live="polite">
                    <Loader />
                    <p>{webcamStatus === 'requesting' ? 'Requesting camera access.' : 'Loading the hand tracking model.'}</p>
                  </div>
                ) : null}

                {issue ? (
                  <div className="camera-shell__banner camera-shell__banner--error" role="status" aria-live="polite">
                    <ExclamationTriangleIcon aria-hidden="true" />
                    <p>{issue.message}</p>
                    <Button variant="secondary" onClick={webcamStatus === 'ready' ? retryHands : retryWebcam}>
                      Try again
                    </Button>
                  </div>
                ) : null}

                {webcamStatus === 'ready' && handStatus === 'ready' && hands.length === 0 ? (
                  <div className="camera-shell__banner" role="status" aria-live="polite">
                    <p>Raise the selected hand shape into view and keep it steady for a moment.</p>
                  </div>
                ) : null}
              </div>

              <div
                ref={feedbackRef}
                className={`practice-feedback practice-feedback--${feedback.tone}`}
                role="status"
                aria-live="polite"
              >
                <span className="practice-feedback__status">
                  <feedback.icon aria-hidden="true" />
                  {feedback.label}
                </span>
                <strong>{selectedEntry.label}</strong>
                <p>{feedback.message}</p>
              </div>

              <div className="practice-actions">
                <Button onClick={recordAttempt}>Record attempt</Button>
                <Button variant="secondary" onClick={() => setResetDialogOpen(true)}>
                  <ArrowPathIcon aria-hidden="true" />
                  Reset progress
                </Button>
              </div>

              <p className="practice-note">
                The feedback lane is ready for live matching, but the current starter set still uses placeholder samples.
                When those samples are captured, the correct-state confirmation will turn on automatically.
              </p>
            </div>
          </Card>

          <Card title="Progress snapshot" description="A small local scorecard for the currently selected sign and the full set.">
            <div className="practice-summary">
              <div className="practice-summary__stats">
                <div className="practice-summary__stat">
                  <strong>{selectedProgress.attempts}</strong>
                  <span>attempts for this sign</span>
                </div>
                <div className="practice-summary__stat">
                  <strong>{selectedProgress.successes}</strong>
                  <span>successful holds</span>
                </div>
                <div className="practice-summary__stat">
                  <strong>{selectedProgress.lastSuccessAt ? formatTimeStamp(selectedProgress.lastSuccessAt) : '—'}</strong>
                  <span>most recent success</span>
                </div>
              </div>

              <div className="practice-summary__stat">
                <strong>{Math.round((totalSuccesses / Math.max(totalAttempts, 1)) * 100)}%</strong>
                <span>success rate across tracked practice attempts</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <ResetProgressModal
        open={resetDialogOpen}
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={resetProgress}
      />
    </section>
  )
}