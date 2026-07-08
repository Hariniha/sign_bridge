// TODO: Capture one or more real landmark samples per sign from the target signer.
// The vocabulary below is intentionally sample-backed rather than fabricated; the
// matcher will ignore entries until actual reference landmark data is supplied.

export const SIGN_VOCABULARY = [
  { id: 'hello', label: 'hello', category: 'greeting', usageNote: 'A brief greeting to start a conversation.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'goodbye', label: 'goodbye', category: 'greeting', usageNote: 'A simple closing sign when the conversation ends.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'thank-you', label: 'thank you', category: 'greeting', usageNote: 'Used after help, directions, or support.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'please', label: 'please', category: 'greeting', usageNote: 'A polite way to make a request.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'sorry', label: 'sorry', category: 'greeting', usageNote: 'Used to apologize or soften a correction.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'yes', label: 'yes', category: 'response', usageNote: 'A quick affirmative response.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'no', label: 'no', category: 'response', usageNote: 'A clear negative response.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'help', label: 'help', category: 'urgent', usageNote: 'Used when assistance is needed right away.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'stop', label: 'stop', category: 'urgent', usageNote: 'Used to ask someone to pause or stop.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'emergency', label: 'emergency', category: 'urgent', usageNote: 'Used when the situation needs immediate attention.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'water', label: 'water', category: 'everyday', usageNote: 'Used when asking for a drink of water.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'bathroom', label: 'bathroom', category: 'everyday', usageNote: 'Used to ask for the restroom.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'wait', label: 'wait', category: 'everyday', usageNote: 'Used to ask for a moment before continuing.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'repeat', label: 'repeat', category: 'everyday', usageNote: 'Used when something needs to be said again.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'understand', label: 'understand', category: 'everyday', usageNote: 'Used to confirm the message made sense.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'pain', label: 'pain', category: 'urgent', usageNote: 'Used to indicate discomfort or injury.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: 'hungry', label: 'hungry', category: 'everyday', usageNote: 'Used when asking for food or explaining hunger.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '0', label: '0', category: 'numbers', usageNote: 'The number zero.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '1', label: '1', category: 'numbers', usageNote: 'The number one.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '2', label: '2', category: 'numbers', usageNote: 'The number two.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '3', label: '3', category: 'numbers', usageNote: 'The number three.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '4', label: '4', category: 'numbers', usageNote: 'The number four.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '5', label: '5', category: 'numbers', usageNote: 'The number five.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '6', label: '6', category: 'numbers', usageNote: 'The number six.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '7', label: '7', category: 'numbers', usageNote: 'The number seven.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '8', label: '8', category: 'numbers', usageNote: 'The number eight.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '9', label: '9', category: 'numbers', usageNote: 'The number nine.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
  { id: '10', label: '10', category: 'numbers', usageNote: 'The number ten.', referenceLandmarks: null, sampleStatus: 'needs-capture' },
]

export const PHRASE_CATEGORIES = ['greeting', 'response', 'urgent', 'everyday', 'numbers']

export const APP_CONFIG = {
  storageKeyPrefix: 'signbridge',
}