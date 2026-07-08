import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  CameraIcon,
  CpuChipIcon,
  ExclamationTriangleIcon,
  VideoCameraSlashIcon,
  ChatBubbleLeftRightIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline'
import gsap from 'gsap'
import { Button } from '../../components/Button.jsx'
import { Card } from '../../components/Card.jsx'
import { IconButton } from '../../components/IconButton.jsx'
import { Loader } from '../../components/Loader.jsx'
import { SessionContext } from '../../context/SessionContext.jsx'
import { SIGN_VOCABULARY } from '../../constants/index.js'
import { formatTimeStamp } from '../../utils/formatters.js'
import { useGestureRecognizer } from '../../hooks/useGestureRecognizer.js'
import { useHandLandmarker } from '../../hooks/useHandLandmarker.js'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js'
import { useWebcam } from '../../hooks/useWebcam.js'
import { GSAP_MOTION, prefersReducedMotion } from '../../utils/gsapConfig.js'

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

function issueContent(status, error, retry) {
  switch (status) {
    case 'unsupported':
      return {
        icon: VideoCameraSlashIcon,
        title: 'This browser cannot open the camera.',
        description: error?.message ?? 'Please switch to a modern browser and try again in a secure tab.',
        actionLabel: 'Try again',
        onAction: retry,
      }
    case 'permission-denied':
      return {
        icon: ExclamationTriangleIcon,
        title: 'Camera access is blocked.',
        description: error?.message ?? 'Please allow camera access in your browser settings and refresh.',
        actionLabel: 'Try again',
        onAction: retry,
      }
    case 'no-camera':
      return {
        icon: CameraIcon,
        title: 'No camera was detected.',
        description: error?.message ?? 'Please connect a camera and reload SignBridge.',
        actionLabel: 'Try again',
        onAction: retry,
      }
    case 'error':
      return {
        icon: ExclamationTriangleIcon,
        title: 'The hand tracking model stopped.',
        description: error?.message ?? 'Please wait a moment and try loading the mode again.',
        actionLabel: 'Reload tracking',
        onAction: retry,
      }
    default:
      return null
  }
}

function drawHands(canvas, hands, width, height) {
  const context = canvas.getContext('2d')

  if (!context) {
    return
  }

  canvas.width = width
  canvas.height = height

  const rootStyles = getComputedStyle(document.documentElement)
  const accentColor = rootStyles.getPropertyValue('--color-accent').trim() || '#1f5b45'
  const accentSurface = rootStyles.getPropertyValue('--color-surface-elevated').trim() || '#ffffff'

  context.clearRect(0, 0, width, height)
  context.lineCap = 'round'
  context.lineJoin = 'round'

  hands.forEach((hand) => {
    const points = hand.landmarks

    context.globalAlpha = 0.74
    context.strokeStyle = accentColor
    context.lineWidth = Math.max(2, Math.min(width, height) * 0.004)

    HAND_CONNECTIONS.forEach(([startIndex, endIndex]) => {
      const startPoint = points[startIndex]
      const endPoint = points[endIndex]

      if (!startPoint || !endPoint) {
        return
      }

      context.beginPath()
      context.moveTo(startPoint.x * width, startPoint.y * height)
      context.lineTo(endPoint.x * width, endPoint.y * height)
      context.stroke()
    })

    points.forEach((point, index) => {
      const x = point.x * width
      const y = point.y * height

      context.globalAlpha = index === 0 ? 1 : 0.9
      context.fillStyle = index === 0 ? accentSurface : accentColor
      context.beginPath()
      context.arc(x, y, index === 0 ? 5.2 : 3.4, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = accentColor
      context.lineWidth = 1
      context.stroke()
    })
  })

  context.globalAlpha = 1
}

export function WebcamView() {
  const { dispatch, currentSession } = useContext(SessionContext)
  const canvasRef = useRef(null)
  const recognitionRef = useRef(null)
  const settingsRef = useRef(null)
  const reducedMotionRef = useRef(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const {
    videoRef,
    videoElement,
    videoSize,
    status: webcamStatus,
    error: webcamError,
    retry: retryWebcam,
  } = useWebcam({ enabled: true })
  const {
    status: handStatus,
    error: handError,
    hands,
    retry: retryHands,
  } = useHandLandmarker({
    enabled: webcamStatus === 'ready',
    videoElement,
  })
  const {
    supported: speechSupported,
    voices,
    voiceName,
    setVoiceName,
    rate,
    setRate,
    pitch,
    setPitch,
    muted,
    setMuted,
    isSpeaking,
    speak,
  } = useSpeechSynthesis()

  const { confirmedMatch, bestMatch } = useGestureRecognizer({
    hands,
    vocabulary: SIGN_VOCABULARY,
    confidenceThreshold: 0.84,
    holdMs: 500,
    enabled: webcamStatus === 'ready' && handStatus === 'ready',
    onConfirmed: (match) => {
      const now = new Date().toISOString()
      speak(match.label)
      dispatch({
        type: 'session/addMessage',
        payload: {
          id: `${match.gestureId}-${now}`,
          text: match.label,
          confidence: match.confidence,
          source: 'sign',
          direction: 'signed',
          createdAt: now,
        },
      })
    },
  })

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion()
  }, [])

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!settingsRef.current || settingsRef.current.contains(event.target)) {
        return
      }

      setSettingsOpen(false)
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useLayoutEffect(() => {
    if (!recognitionRef.current || !confirmedMatch) {
      return undefined
    }

    if (reducedMotionRef.current) {
      recognitionRef.current.style.opacity = '1'
      recognitionRef.current.style.transform = 'none'
      return undefined
    }

    const animation = gsap.fromTo(
      recognitionRef.current,
      { opacity: 0, y: 12, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: GSAP_MOTION.duration.page, ease: GSAP_MOTION.ease.standard },
    )

    return () => animation.kill()
  }, [confirmedMatch])

  const issue = useMemo(
    () => issueContent(webcamStatus, webcamError, retryWebcam) ?? issueContent(handStatus, handError, retryHands),
    [handError, handStatus, retryHands, retryWebcam, webcamError, webcamStatus],
  )

  useEffect(() => {
    if (!canvasRef.current || !videoSize.width || !videoSize.height) {
      return undefined
    }

    drawHands(canvasRef.current, hands, videoSize.width, videoSize.height)
    return undefined
  }, [hands, videoSize.height, videoSize.width])

  if (issue && webcamStatus !== 'ready' && webcamStatus !== 'requesting') {
    const IssueIcon = issue.icon

    return (
      <Card title="Camera status" description="A calm, local webcam setup is required for this mode.">
        <div className="camera-state" role="status">
          <span className="camera-state__icon" aria-hidden="true">
            <IssueIcon />
          </span>
          <div className="camera-state__content">
            <strong>{issue.title}</strong>
            <p>{issue.description}</p>
          </div>
          <Button onClick={issue.onAction}>Try again</Button>
        </div>
      </Card>
    )
  }

  const modelLoading = handStatus === 'loading'
  const modelError = handStatus === 'error' ? issueContent(handStatus, handError, retryHands) : null
  const transcript = currentSession?.messages ?? []
  const liveLabel = bestMatch?.label ?? 'Awaiting a stable match'
  const liveConfidence = bestMatch ? Math.round(bestMatch.confidence * 100) : 0
  const speechLabel = muted ? 'Text only' : isSpeaking ? 'Speaking' : 'Voice on'
  const selectedVoiceLabel = voices.find((voice) => voice.name === voiceName)?.name ?? 'System default'

  return (
    <div className="sign-to-text-workspace">
      <Card title="Live camera" description="Hand landmarks are drawn locally in the browser. No words are recognized yet.">
        <div className="camera-shell">
          <video
            ref={videoRef}
            className="camera-shell__video"
            autoPlay
            muted
            playsInline
            aria-label="Live camera preview"
          />
          <canvas ref={canvasRef} className="camera-shell__overlay" aria-hidden="true" />

          <div className="camera-shell__topbar">
            <span className={`camera-pill ${webcamStatus === 'ready' ? 'camera-pill--ready' : ''}`}>
              <CameraIcon aria-hidden="true" />
              {webcamStatus === 'ready' ? 'Camera ready' : 'Starting camera'}
            </span>
            <span className={`camera-pill ${handStatus === 'ready' ? 'camera-pill--ready' : ''}`}>
              <CpuChipIcon aria-hidden="true" />
              {handStatus === 'ready' ? 'Tracking hands' : 'Loading hand model'}
            </span>
          </div>

          {modelLoading ? (
            <div className="camera-shell__banner" role="status" aria-live="polite">
              <Loader />
              <p>Loading the hand tracking model. This happens once and stays inside your browser.</p>
            </div>
          ) : null}

          {modelError ? (
            <div className="camera-shell__banner camera-shell__banner--error" role="status" aria-live="polite">
              <ExclamationTriangleIcon aria-hidden="true" />
              <p>{modelError.description}</p>
              <Button variant="secondary" onClick={modelError.onAction}>Reload tracking</Button>
            </div>
          ) : null}

          {webcamStatus === 'ready' && handStatus === 'ready' && hands.length === 0 ? (
            <div className="camera-shell__banner" role="status" aria-live="polite">
              <p>Raise one or both hands into view to begin tracking landmarks.</p>
            </div>
          ) : null}
        </div>

        <div className="camera-help">
          <p>
            Keep your hand in frame and move naturally. The overlay is intentionally subtle so the camera stays easy to read.
          </p>
        </div>
      </Card>

      <div className="recognition-stack">
        <Card title="Recognized sign" description="A stable match appears here after it holds briefly.">
          <div className="recognized-sign-toolbar" ref={settingsRef}>
            <div className="recognized-sign-actions">
              <IconButton
                variant="secondary"
                aria-label={muted ? 'Unmute speech output' : 'Mute speech output'}
                aria-pressed={muted}
                onClick={() => setMuted((current) => !current)}
              >
                {muted ? <SpeakerXMarkIcon aria-hidden="true" /> : <SpeakerWaveIcon aria-hidden="true" />}
              </IconButton>

              <div className="recognized-sign-status" aria-live="polite">
                <span className="recognized-sign-status__label">{speechLabel}</span>
                {!speechSupported ? <span className="recognized-sign-status__note">Speech output is not available in this browser.</span> : null}
              </div>

              <button
                type="button"
                className="settings-toggle"
                aria-expanded={settingsOpen}
                aria-controls="speech-settings"
                onClick={() => setSettingsOpen((current) => !current)}
              >
                <AdjustmentsHorizontalIcon aria-hidden="true" />
                <span>Voice</span>
              </button>
            </div>

            {settingsOpen ? (
              <div id="speech-settings" className="speech-settings" role="region" aria-label="Speech settings">
                <label>
                  <span>Voice</span>
                  <select value={voiceName} onChange={(event) => setVoiceName(event.target.value)}>
                    {voices.length === 0 ? <option value="">System default</option> : null}
                    {voices.map((voice) => (
                      <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Rate</span>
                  <input
                    type="range"
                    min="0.7"
                    max="1.2"
                    step="0.05"
                    value={rate}
                    onChange={(event) => setRate(Number(event.target.value))}
                  />
                </label>

                <label>
                  <span>Pitch</span>
                  <input
                    type="range"
                    min="0.7"
                    max="1.3"
                    step="0.05"
                    value={pitch}
                    onChange={(event) => setPitch(Number(event.target.value))}
                  />
                </label>

                <p className="speech-settings__summary">Using {selectedVoiceLabel}. Spoken output follows the current browser voice.</p>
              </div>
            ) : null}
          </div>

          <div ref={recognitionRef} className="recognized-sign">
            <span className="recognized-sign__label">{confirmedMatch?.label ?? liveLabel}</span>
            <span className="recognized-sign__meta">
              {confirmedMatch
                ? `${Math.round(confirmedMatch.confidence * 100)}% confidence`
                : `Tracking at ${liveConfidence}% confidence`}
            </span>
          </div>
        </Card>

        <Card title="Running transcript" description="The current session capture stays local and ready for review.">
          {transcript.length === 0 ? (
            <div className="transcript-empty">
              <ChatBubbleLeftRightIcon aria-hidden="true" />
              <p>Confirmed signs will appear here as the session continues.</p>
            </div>
          ) : (
            <ol className="transcript-list">
              {transcript.map((entry) => (
                <li key={entry.id} className="transcript-item">
                  <span className="transcript-item__text">{entry.text}</span>
                  <span className="transcript-item__meta">
                    {Math.round((entry.confidence ?? 0) * 100)}% • {formatTimeStamp(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        {!speechSupported ? (
          <p className="speech-support-note">Speech output is unavailable here, so SignBridge will stay text-only in this browser.</p>
        ) : null}
      </div>
    </div>
  )
}