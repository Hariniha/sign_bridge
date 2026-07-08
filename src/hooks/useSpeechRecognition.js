import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const NO_SPEECH_TIMEOUT_MS = 8000

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

function createFriendlySpeechError(kind, fallbackMessage) {
  switch (kind) {
    case 'permission-denied':
      return {
        kind,
        message: 'Microphone access is blocked. Please allow it in your browser settings and try again.',
      }
    case 'no-speech':
      return {
        kind,
        message: 'No speech was detected. Please try speaking a little more clearly and start again.',
      }
    case 'unsupported':
      return {
        kind,
        message: 'This browser does not support live speech recognition.',
      }
    default:
      return {
        kind: kind ?? 'error',
        message: fallbackMessage ?? 'Speech recognition could not be started.',
      }
  }
}

export function useSpeechRecognition() {
  const recognitionRef = useRef(null)
  const noSpeechTimerRef = useRef(null)
  const isListeningRef = useRef(false)
  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [lastFinalUtterance, setLastFinalUtterance] = useState('')
  const [error, setError] = useState(null)
  const supported = Boolean(getSpeechRecognitionConstructor())

  const clearNoSpeechTimer = useCallback(() => {
    if (noSpeechTimerRef.current) {
      window.clearTimeout(noSpeechTimerRef.current)
      noSpeechTimerRef.current = null
    }
  }, [])

  const restartNoSpeechTimer = useCallback(() => {
    clearNoSpeechTimer()

    noSpeechTimerRef.current = window.setTimeout(() => {
      if (isListeningRef.current) {
        setError(createFriendlySpeechError('no-speech'))
        recognitionRef.current?.stop()
      }
    }, NO_SPEECH_TIMEOUT_MS)
  }, [clearNoSpeechTimer])

  useEffect(() => {
    const SpeechRecognition = getSpeechRecognitionConstructor()

    if (!SpeechRecognition) {
      return undefined
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.continuous = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      isListeningRef.current = true
      setIsListening(true)
      restartNoSpeechTimer()
    }

    recognition.onspeechstart = () => {
      restartNoSpeechTimer()
    }

    recognition.onresult = (event) => {
      restartNoSpeechTimer()

      let interim = ''
      let final = ''

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        const transcript = result[0]?.transcript?.trim() ?? ''

        if (!transcript) {
          continue
        }

        if (result.isFinal) {
          final = final ? `${final} ${transcript}` : transcript
        } else {
          interim = interim ? `${interim} ${transcript}` : transcript
        }
      }

      if (interim) {
        setInterimTranscript(interim)
      }

      if (final) {
        setLastFinalUtterance(final)
        setFinalTranscript((current) => (current ? `${current} ${final}` : final))
        setInterimTranscript('')
      }
    }

    recognition.onerror = (event) => {
      const kind = event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'permission-denied'
        : event.error === 'no-speech'
          ? 'no-speech'
          : event.error === 'network'
            ? 'error'
            : 'error'

      setError(createFriendlySpeechError(kind, 'Speech recognition encountered a problem.'))
      setIsListening(false)
      isListeningRef.current = false
      clearNoSpeechTimer()
    }

    recognition.onend = () => {
      setIsListening(false)
      isListeningRef.current = false
      clearNoSpeechTimer()
    }

    recognitionRef.current = recognition

    return () => {
      clearNoSpeechTimer()
      recognition.stop()
      recognitionRef.current = null
    }
  }, [clearNoSpeechTimer, restartNoSpeechTimer])

  const start = useCallback(() => {
    if (!supported || !recognitionRef.current) {
      setError(createFriendlySpeechError('unsupported'))
      return
    }

    setError(null)
    setInterimTranscript('')
    setLastFinalUtterance('')
    restartNoSpeechTimer()

    try {
      recognitionRef.current.start()
    } catch {
      setError(createFriendlySpeechError('error', 'Speech recognition could not be started.'))
    }
  }, [restartNoSpeechTimer, supported])

  const stop = useCallback(() => {
    clearNoSpeechTimer()
    recognitionRef.current?.stop()
    setIsListening(false)
    isListeningRef.current = false
  }, [clearNoSpeechTimer])

  const transcript = useMemo(() => finalTranscript.trim(), [finalTranscript])

  return {
    supported,
    isListening,
    interimTranscript,
    finalTranscript: transcript,
    lastFinalUtterance,
    error,
    start,
    stop,
  }
}
