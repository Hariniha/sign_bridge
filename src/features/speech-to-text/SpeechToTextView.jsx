import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { MicrophoneIcon } from '@heroicons/react/24/outline'
import gsap from 'gsap'
import { Card } from '../../components/Card.jsx'
import { CaptionDisplay } from '../../components/CaptionDisplay.jsx'
import { SessionContext } from '../../context/SessionContext.jsx'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js'
import { GSAP_MOTION, prefersReducedMotion } from '../../utils/gsapConfig.js'
import '../../components/caption-display.css'

function getSpeechIssue(error, supported) {
  if (!supported) {
    return {
      title: 'Live speech recognition is not available in this browser.',
      message: 'Please use a browser with SpeechRecognition support, such as Chrome or Edge.',
    }
  }

  if (!error) {
    return null
  }

  return {
    title: error.message,
    message: 'You can still switch to text input or try again after checking microphone permissions.',
  }
}

export function SpeechToTextView() {
  const { dispatch, currentSession } = useContext(SessionContext)
  const listeningDotRef = useRef(null)
  const captionRef = useRef(null)
  const reducedMotionRef = useRef(false)
  const appendedUtteranceRef = useRef('')
  const {
    supported,
    isListening,
    interimTranscript,
    finalTranscript,
    lastFinalUtterance,
    error,
    start,
    stop,
  } = useSpeechRecognition()

  const issue = useMemo(() => getSpeechIssue(error, supported), [error, supported])

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion()
  }, [])

  useLayoutEffect(() => {
    if (!listeningDotRef.current || !isListening) {
      return undefined
    }

    if (reducedMotionRef.current) {
      listeningDotRef.current.style.transform = 'scale(1)'
      return undefined
    }

    const animation = gsap.to(listeningDotRef.current, {
      scale: 1.12,
      opacity: 0.7,
      duration: GSAP_MOTION.duration.pulse,
      ease: GSAP_MOTION.ease.calm,
      yoyo: true,
      repeat: -1,
    })

    return () => animation.kill()
  }, [isListening])

  useLayoutEffect(() => {
    if (!captionRef.current || !finalTranscript) {
      return undefined
    }

    if (reducedMotionRef.current) {
      captionRef.current.style.opacity = '1'
      captionRef.current.style.transform = 'none'
      return undefined
    }

    const animation = gsap.fromTo(
      captionRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: GSAP_MOTION.duration.medium, ease: GSAP_MOTION.ease.standard },
    )

    return () => animation.kill()
  }, [finalTranscript])

  useEffect(() => {
    if (!lastFinalUtterance || lastFinalUtterance === appendedUtteranceRef.current) {
      return undefined
    }

    const now = new Date().toISOString()

    appendedUtteranceRef.current = lastFinalUtterance
    dispatch({
      type: 'session/addMessage',
      payload: {
        id: `spoken-${now}`,
        text: lastFinalUtterance,
        confidence: 1,
        source: 'speech',
        direction: 'spoken',
        createdAt: now,
      },
    })

    return undefined
  }, [dispatch, lastFinalUtterance])

  const transcript = currentSession?.messages ?? []

  return (
    <section className="speech-to-text-view">
      <Card title="Speech captions" description="Large, calm captions for the hearing participant to follow at a glance.">
        <div className="speech-toolbar">
          <button
            type="button"
            className={`speech-listen-button ${isListening ? 'speech-listen-button--active' : ''}`}
            onClick={isListening ? stop : start}
            aria-pressed={isListening}
          >
            <span className="speech-listen-button__icon" aria-hidden="true">
              <MicrophoneIcon />
            </span>
            <span className="speech-listen-button__text">{isListening ? 'Stop listening' : 'Start listening'}</span>
            <span ref={listeningDotRef} className="speech-listen-button__dot" aria-hidden="true" />
          </button>

          {!supported ? (
            <p className="speech-unsupported-note">
              Live speech recognition is not supported here, so this view stays text-only.
            </p>
          ) : null}
        </div>

        {issue ? (
          <div className="speech-status" role="status" aria-live="polite">
            <strong>{issue.title}</strong>
            <p>{issue.message}</p>
          </div>
        ) : null}

        <CaptionDisplay text={finalTranscript} interimText={interimTranscript} />
      </Card>

      <Card title="Shared session transcript" description="This current session includes both spoken and signed messages.">
        {transcript.length === 0 ? (
          <p className="speech-empty">Captured speech will appear here once you begin listening.</p>
        ) : (
          <ol className="speech-transcript-list">
            {transcript.map((entry) => (
              <li key={entry.id} className="speech-transcript-item">
                <span className={`speech-transcript-item__direction speech-transcript-item__direction--${entry.direction ?? entry.source}`}>
                  {entry.direction ?? entry.source}
                </span>
                <span className="speech-transcript-item__text">{entry.text}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </section>
  )
}
