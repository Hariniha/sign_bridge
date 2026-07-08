import { createContext, useEffect, useMemo, useReducer } from 'react'

const SessionContext = createContext(null)

const STORAGE_KEYS = {
  activeSession: 'signbridge.activeSession',
  sessions: 'signbridge.sessions',
  preferences: 'signbridge.userPreferences',
}

function createSession() {
  const now = new Date().toISOString()

  return {
    id: `session-${now}`,
    startedAt: now,
    updatedAt: now,
    messages: [],
  }
}

function normalizeSession(session) {
  if (!session || typeof session !== 'object') {
    return null
  }

  return {
    id: typeof session.id === 'string' ? session.id : createSession().id,
    startedAt: typeof session.startedAt === 'string' ? session.startedAt : new Date().toISOString(),
    updatedAt: typeof session.updatedAt === 'string' ? session.updatedAt : new Date().toISOString(),
    messages: Array.isArray(session.messages) ? session.messages : [],
  }
}

function readStoredState() {
  const fallbackSession = createSession()

  if (typeof window === 'undefined') {
    return {
      activeSessionId: fallbackSession.id,
      sessions: [fallbackSession],
      preferences: {},
    }
  }

  try {
    const storedActiveSession = normalizeSession(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.activeSession) ?? 'null'))
    const storedSessions = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.sessions) ?? 'null')
    const storedPreferences = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.preferences) ?? 'null')

    const sessions = Array.isArray(storedSessions)
      ? storedSessions.map(normalizeSession).filter(Boolean)
      : []

    if (storedActiveSession && !sessions.some((session) => session.id === storedActiveSession.id)) {
      sessions.unshift(storedActiveSession)
    }

    const activeSessionId = storedActiveSession?.id ?? sessions[0]?.id ?? fallbackSession.id

    return {
      activeSessionId,
      sessions: sessions.length > 0 ? sessions : [fallbackSession],
      preferences: storedPreferences && typeof storedPreferences === 'object' ? storedPreferences : {},
    }
  } catch {
    return {
      activeSessionId: fallbackSession.id,
      sessions: [fallbackSession],
      preferences: {},
    }
  }
}

function createNextSessionState(state) {
  const nextSession = createSession()

  return {
    ...state,
    activeSessionId: nextSession.id,
    sessions: [nextSession, ...state.sessions],
  }
}

function sessionReducer(state, action) {
  switch (action.type) {
    case 'session/addMessage': {
      const now = new Date().toISOString()
      const nextMessage = action.payload

      // Messages keep both a source and a direction so future history views can
      // distinguish who spoke from which modality.

      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id !== state.activeSessionId
            ? session
            : {
                ...session,
                updatedAt: now,
                messages: [...session.messages, nextMessage],
              },
        ),
      }
    }
    case 'session/clearActive': {
      return createNextSessionState(state)
    }
    case 'session/startNew': {
      return createNextSessionState(state)
    }
    default:
      return state
  }
}

export function SessionProvider({ children }) {
  const [state, dispatch] = useReducer(sessionReducer, undefined, readStoredState)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const currentSession = state.sessions.find((session) => session.id === state.activeSessionId) ?? state.sessions[0] ?? createSession()

    try {
      window.localStorage.setItem(STORAGE_KEYS.activeSession, JSON.stringify(currentSession))
      window.localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(state.sessions))
      window.localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(state.preferences))
    } catch {
      // Persistence is best-effort; the app should keep working if storage is blocked.
    }
  }, [state.activeSessionId, state.preferences, state.sessions])

  const value = useMemo(
    () => ({
      state,
      dispatch,
      currentSession: state.sessions.find((session) => session.id === state.activeSessionId) ?? state.sessions[0],
    }),
    [state],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export { SessionContext }