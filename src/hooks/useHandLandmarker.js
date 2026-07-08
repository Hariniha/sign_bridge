import { useCallback, useEffect, useRef, useState } from 'react'

const FRAME_INTERVAL_MS = 1000 / 18

function formatDetectionError() {
  return 'The hand tracking model could not finish loading. Please try again in a moment.'
}

function toPlainLandmarks(results) {
  return (results?.multiHandLandmarks ?? []).map((handLandmarks) =>
    handLandmarks.map((point) => ({
      x: point.x,
      y: point.y,
      z: point.z,
    })),
  )
}

export function useHandLandmarker({ enabled = false, videoElement = null } = {}) {
  const detectorRef = useRef(null)
  const animationFrameRef = useRef(0)
  const isMountedRef = useRef(false)
  const isSendingRef = useRef(false)
  const lastFrameAtRef = useRef(0)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [hands, setHands] = useState([])

  const stop = useCallback(() => {
    cancelAnimationFrame(animationFrameRef.current)
    animationFrameRef.current = 0
    isSendingRef.current = false
    lastFrameAtRef.current = 0

    if (detectorRef.current?.close) {
      detectorRef.current.close()
    }

    detectorRef.current = null
  }, [])

  const start = useCallback(async () => {
    if (!enabled || !videoElement) {
      return
    }

    if (typeof window === 'undefined') {
      setStatus('unsupported')
      setError({ message: 'This browser cannot start hand tracking.' })
      return
    }

    setStatus('loading')
    setError(null)

    try {
      const { Hands } = await import('@mediapipe/hands')

      if (!isMountedRef.current) {
        return
      }

      const detector = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })

      detector.setOptions({
        selfieMode: true,
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.6,
      })

      detector.onResults((results) => {
        if (!isMountedRef.current) {
          return
        }

        setHands(toPlainLandmarks(results))
      })

      detectorRef.current = detector
      setStatus('ready')

      const loop = async (timestamp) => {
        if (!isMountedRef.current || !detectorRef.current) {
          return
        }

        animationFrameRef.current = requestAnimationFrame(loop)

        if (!videoElement || videoElement.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          return
        }

        if (timestamp - lastFrameAtRef.current < FRAME_INTERVAL_MS) {
          return
        }

        if (isSendingRef.current) {
          return
        }

        isSendingRef.current = true
        lastFrameAtRef.current = timestamp

        try {
          await detectorRef.current.send({ image: videoElement })
        } catch (sendError) {
          if (sendError?.name !== 'AbortError' && isMountedRef.current) {
            setStatus('error')
            setError({ message: formatDetectionError(sendError) })
          }
        } finally {
          isSendingRef.current = false
        }
      }

      animationFrameRef.current = requestAnimationFrame(loop)
    } catch {
      if (!isMountedRef.current) {
        return
      }

      setStatus('error')
      setError({ message: formatDetectionError() })
    }
  }, [enabled, videoElement])

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      stop()
    }
  }, [stop])

  useEffect(() => {
    if (!enabled || !videoElement) {
      stop()
      queueMicrotask(() => {
        setHands([])
        setStatus('idle')
        setError(null)
      })
      return undefined
    }

    queueMicrotask(() => {
      void start()
    })

    return () => {
      stop()
    }
  }, [enabled, start, stop, videoElement])

  return {
    status,
    error,
    hands,
    retry: start,
  }
}