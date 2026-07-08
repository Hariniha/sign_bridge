import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

function createEmptyVoices() {
  return []
}

export function useSpeechSynthesis() {
  const utteranceRef = useRef(null)
  const [voices, setVoices] = useState(createEmptyVoices)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [muted, setMuted] = useState(false)
  const [voiceName, setVoiceName] = useState('')
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const supported =
    typeof window !== 'undefined' && Boolean(window.speechSynthesis) && Boolean(window.SpeechSynthesisUtterance)

  useEffect(() => {
    if (!supported) {
      return undefined
    }

    const speechSynthesis = window.speechSynthesis

    const updateVoices = () => {
      const availableVoices = speechSynthesis.getVoices()
      setVoices(availableVoices)

      if (!voiceName && availableVoices.length > 0) {
        const preferredVoice = availableVoices.find((voice) => voice.default) ?? availableVoices[0]
        if (preferredVoice) {
          setVoiceName(preferredVoice.name)
        }
      }
    }

    updateVoices()
    speechSynthesis.addEventListener('voiceschanged', updateVoices)

    return () => {
      speechSynthesis.removeEventListener('voiceschanged', updateVoices)
      speechSynthesis.cancel()
    }
  }, [supported, voiceName])

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.name === voiceName) ?? voices.find((voice) => voice.default) ?? voices[0] ?? null,
    [voiceName, voices],
  )

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return
    }

    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  const speak = useCallback(
    (text) => {
      if (!supported || muted || !text?.trim()) {
        return
      }

      const speechSynthesis = window.speechSynthesis
      speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utteranceRef.current = utterance
      utterance.rate = rate
      utterance.pitch = pitch

      if (selectedVoice) {
        utterance.voice = selectedVoice
      }

      utterance.onstart = () => {
        setIsSpeaking(true)
      }

      utterance.onend = () => {
        setIsSpeaking(false)
      }

      utterance.onerror = () => {
        setIsSpeaking(false)
      }

      speechSynthesis.speak(utterance)
    },
    [muted, pitch, rate, selectedVoice, supported],
  )

  return {
    supported,
    voices,
    selectedVoice,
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
    stop,
  }
}