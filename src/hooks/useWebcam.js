import { useCallback, useEffect, useRef, useState } from 'react'

function getFriendlyCameraError(error) {
  if (!error) {
    return { status: 'error', message: 'Camera access could not be started.' }
  }

  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    return {
      status: 'permission-denied',
      message: 'Camera access was blocked. Please allow it in your browser settings and refresh.',
    }
  }

  if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError' || error.name === 'OverconstrainedError') {
    return {
      status: 'no-camera',
      message: 'No camera was found. Please connect a camera and try again.',
    }
  }

  return {
    status: 'error',
    message: 'Camera access could not be started. Please check your device settings and try again.',
  }
}

export function useWebcam({ enabled = true } = {}) {
  const streamRef = useRef(null)
  const videoElementRef = useRef(null)
  const [videoElement, setVideoElement] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [videoSize, setVideoSize] = useState({ width: 0, height: 0 })

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (videoElementRef.current) {
      videoElementRef.current.pause?.()
      videoElementRef.current.srcObject = null
      videoElementRef.current.onloadedmetadata = null
    }
  }, [])

  const attachStream = useCallback(() => {
    const video = videoElementRef.current

    if (!video || !streamRef.current) {
      return
    }

    video.srcObject = streamRef.current
    video.playsInline = true
    video.muted = true
    video.autoplay = true

    video.onloadedmetadata = () => {
      setVideoSize({
        width: video.videoWidth,
        height: video.videoHeight,
      })

      video.play().catch(() => {
        // The feed still initializes correctly even if autoplay needs a user gesture.
      })
    }
  }, [])

  const start = useCallback(async () => {
    if (!enabled) {
      return
    }

    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      setError({ message: 'This browser does not support live camera capture for SignBridge.' })
      return
    }

    if (window.isSecureContext === false) {
      setStatus('unsupported')
      setError({ message: 'Camera access needs a secure browser tab. Please open SignBridge over https or localhost.' })
      return
    }

    setStatus('requesting')
    setError(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      streamRef.current = stream
      setStatus('ready')
      attachStream()
    } catch (cameraError) {
      const friendlyError = getFriendlyCameraError(cameraError)
      setStatus(friendlyError.status)
      setError({ message: friendlyError.message })
    }
  }, [attachStream, enabled])

  useEffect(() => {
    videoElementRef.current = videoElement
    attachStream()
  }, [attachStream, videoElement])

  useEffect(() => {
    if (!enabled) {
      stop()
      queueMicrotask(() => {
        setVideoSize({ width: 0, height: 0 })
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
  }, [enabled, start, stop])

  const ref = useCallback((node) => {
    setVideoElement(node)
  }, [])

  return {
    videoRef: ref,
    videoElement,
    videoSize,
    status,
    error,
    retry: start,
    stop,
  }
}