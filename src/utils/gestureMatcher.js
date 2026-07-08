const KEY_LANDMARK_INDICES = [0, 1, 2, 3, 4, 5, 8, 9, 12, 13, 16, 17, 20]

function normalizeLandmarks(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length === 0) {
    return null
  }

  const wrist = landmarks[0]
  if (!wrist) {
    return null
  }

  let maxDistance = 0

  const translated = landmarks.map((point) => {
    const x = point.x - wrist.x
    const y = point.y - wrist.y
    const z = (point.z ?? 0) - (wrist.z ?? 0)
    const distance = Math.hypot(x, y, z)

    if (distance > maxDistance) {
      maxDistance = distance
    }

    return { x, y, z }
  })

  const scale = maxDistance || 1

  return translated.map((point) => ({
    x: point.x / scale,
    y: point.y / scale,
    z: point.z / scale,
  }))
}

function averageDistance(left, right) {
  if (!left || !right || left.length < KEY_LANDMARK_INDICES.length || right.length < KEY_LANDMARK_INDICES.length) {
    return Number.POSITIVE_INFINITY
  }

  let total = 0

  KEY_LANDMARK_INDICES.forEach((index) => {
    const leftPoint = left[index]
    const rightPoint = right[index]

    if (!leftPoint || !rightPoint) {
      total += 1
      return
    }

    total += Math.hypot(leftPoint.x - rightPoint.x, leftPoint.y - rightPoint.y, (leftPoint.z ?? 0) - (rightPoint.z ?? 0))
  })

  return total / KEY_LANDMARK_INDICES.length
}

export function matchGesture(liveLandmarks, referenceLandmarks) {
  const normalizedLive = normalizeLandmarks(liveLandmarks)
  const normalizedReference = normalizeLandmarks(referenceLandmarks)

  if (!normalizedLive || !normalizedReference) {
    return null
  }

  const distance = averageDistance(normalizedLive, normalizedReference)
  const confidence = Math.max(0, 1 - distance)

  return {
    distance,
    confidence,
  }
}

export function findBestGestureMatch(liveHands, vocabulary) {
  if (!Array.isArray(liveHands) || liveHands.length === 0) {
    return null
  }

  let bestMatch = null

  liveHands.forEach((handLandmarks) => {
    vocabulary.forEach((entry) => {
      if (!entry.referenceLandmarks) {
        return
      }

      const referenceSamples = Array.isArray(entry.referenceLandmarks)
        ? entry.referenceLandmarks
        : [entry.referenceLandmarks]

      referenceSamples.forEach((sample) => {
        const match = matchGesture(handLandmarks, sample)

        if (!match) {
          return
        }

        if (!bestMatch || match.confidence > bestMatch.confidence) {
          bestMatch = {
            gestureId: entry.id,
            label: entry.label,
            category: entry.category,
            confidence: match.confidence,
            distance: match.distance,
          }
        }
      })
    })
  })

  return bestMatch
}

export { normalizeLandmarks }