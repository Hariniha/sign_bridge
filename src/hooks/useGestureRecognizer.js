import { useEffect, useMemo, useRef, useState } from 'react'
import { findBestGestureMatch } from '../utils/gestureMatcher.js'

export function useGestureRecognizer({ hands, vocabulary, confidenceThreshold = 0.82, holdMs = 500, enabled = true, onConfirmed }) {
  const candidateRef = useRef(null)
  const confirmedRef = useRef(null)
  const holdStartRef = useRef(null)
  const [confirmedMatch, setConfirmedMatch] = useState(null)

  const bestMatch = useMemo(() => findBestGestureMatch(hands, vocabulary), [hands, vocabulary])

  useEffect(() => {
    if (!enabled) {
      candidateRef.current = null
      confirmedRef.current = null
      holdStartRef.current = null
      return undefined
    }

    const now = performance.now()

    if (!bestMatch || bestMatch.confidence < confidenceThreshold) {
      candidateRef.current = null
      holdStartRef.current = null
      return undefined
    }

    const candidateId = candidateRef.current?.gestureId
    if (candidateId !== bestMatch.gestureId) {
      candidateRef.current = bestMatch
      holdStartRef.current = now
      return undefined
    }

    if (!holdStartRef.current) {
      holdStartRef.current = now
      return undefined
    }

    const heldLongEnough = now - holdStartRef.current >= holdMs
    const isNewConfirmation = confirmedRef.current?.gestureId !== bestMatch.gestureId

    if (heldLongEnough && isNewConfirmation) {
      confirmedRef.current = bestMatch
      queueMicrotask(() => {
        setConfirmedMatch(bestMatch)
        onConfirmed?.(bestMatch)
      })
    }

    return undefined
  }, [bestMatch, confidenceThreshold, enabled, holdMs, onConfirmed])

  return {
    bestMatch,
    confirmedMatch,
  }
}