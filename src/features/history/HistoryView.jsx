import { useContext, useMemo, useState } from 'react'
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ClockIcon,
  HandRaisedIcon,
  SpeakerWaveIcon,
} from '@heroicons/react/24/outline'
import { Button } from '../../components/Button.jsx'
import { Card } from '../../components/Card.jsx'
import { SessionContext } from '../../context/SessionContext.jsx'
import { formatTimeStamp } from '../../utils/formatters.js'
import './history.css'

function getDirectionLabel(entry) {
  const direction = entry?.direction ?? entry?.source ?? 'system'

  switch (direction) {
    case 'signed':
      return 'Signed'
    case 'spoken':
      return 'Spoken'
    default:
      return 'System'
  }
}

function getDirectionClass(entry) {
  const direction = entry?.direction ?? entry?.source ?? 'system'
  return direction === 'spoken' ? 'history-entry--spoken' : 'history-entry--signed'
}

function buildTranscriptFile(session) {
  const lines = []

  lines.push('SignBridge Session Transcript')
  lines.push(`Session started: ${session.startedAt ? new Date(session.startedAt).toLocaleString() : 'Unknown'}`)
  lines.push(`Last updated: ${session.updatedAt ? new Date(session.updatedAt).toLocaleString() : 'Unknown'}`)
  lines.push('')

  if (!session.messages.length) {
    lines.push('No transcript entries recorded yet.')
  } else {
    session.messages.forEach((entry) => {
      lines.push(`[${formatTimeStamp(entry.createdAt ?? session.startedAt)}] ${getDirectionLabel(entry)}: ${entry.text ?? ''}`)
    })
  }

  return `${lines.join('\n')}\n`
}

function ResetHistoryModal({ open, onCancel, onConfirm }) {
  if (!open) {
    return null
  }

  return (
    <div className="history-modal" role="presentation">
      <button type="button" className="history-modal__backdrop" aria-label="Close reset dialog" onClick={onCancel} />
      <section className="history-modal__panel" role="dialog" aria-modal="true" aria-labelledby="history-reset-title">
        <h3 id="history-reset-title">Start a new session?</h3>
        <p>
          This clears the current transcript and begins a fresh session in local storage. The previous transcript will
          no longer appear in the live history view.
        </p>
        <div className="history-modal__actions">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Start new session</Button>
        </div>
      </section>
    </div>
  )
}

export function HistoryView() {
  const { currentSession, dispatch } = useContext(SessionContext)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)

  const transcript = useMemo(() => currentSession?.messages ?? [], [currentSession?.messages])

  const summary = useMemo(() => {
    const signedCount = transcript.filter((entry) => (entry.direction ?? entry.source) === 'signed').length
    const spokenCount = transcript.filter((entry) => (entry.direction ?? entry.source) === 'spoken').length

    return {
      total: transcript.length,
      signedCount,
      spokenCount,
    }
  }, [transcript])

  const exportTranscript = () => {
    if (typeof window === 'undefined') {
      return
    }

    const transcriptText = buildTranscriptFile(currentSession)
    const blob = new Blob([transcriptText], { type: 'text/plain;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    const datePart = currentSession?.startedAt ? new Date(currentSession.startedAt).toISOString().slice(0, 10) : 'session'

    anchor.href = url
    anchor.download = `signbridge-transcript-${datePart}.txt`
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => window.URL.revokeObjectURL(url), 0)
  }

  const startNewSession = () => {
    dispatch({ type: 'session/startNew' })
    setResetDialogOpen(false)
  }

  return (
    <section className="history-view">
      <div className="history-intro">
        <p className="history-kicker">Shared conversation history</p>
        <h2>Review the live transcript from this session without leaving the conversation.</h2>
        <p>
          Signed and spoken messages stay in a single running timeline. The layout stays restrained and typographic,
          closer to a transcript than a chat app.
        </p>
      </div>

      <div className="history-actions">
        <Button variant="secondary" onClick={exportTranscript} disabled={summary.total === 0}>
          <ArrowDownTrayIcon aria-hidden="true" />
          Export transcript
        </Button>
        <Button variant="secondary" onClick={() => setResetDialogOpen(true)}>
          <ArrowPathIcon aria-hidden="true" />
          Start new session
        </Button>
      </div>

      <div className="history-summary" aria-label="Session summary">
        <div className="history-summary__stat">
          <strong>{summary.total}</strong>
          <span>entries in the current transcript</span>
        </div>
        <div className="history-summary__stat">
          <strong>{summary.signedCount}</strong>
          <span>signed entries</span>
        </div>
        <div className="history-summary__stat">
          <strong>{summary.spokenCount}</strong>
          <span>spoken entries</span>
        </div>
      </div>

      <Card
        title="Current session transcript"
        description="Each line shows the direction, the recognized text, and the time it entered the shared conversation."
      >
        {transcript.length === 0 ? (
          <div className="history-empty">
            <span className="history-empty__icon" aria-hidden="true">
              <ClockIcon />
            </span>
            <strong>No transcript yet</strong>
            <p>Start signing or speaking and the shared timeline will fill in here automatically.</p>
          </div>
        ) : (
          <ol className="history-transcript" aria-live="polite">
            {transcript.map((entry) => {
              const directionLabel = getDirectionLabel(entry)
              const directionClass = getDirectionClass(entry)

              return (
                <li key={entry.id} className={`history-entry ${directionClass}`}>
                  <article className="history-entry__card">
                    <header className="history-entry__meta">
                      <span className="history-entry__direction">
                        {directionLabel === 'Signed' ? <HandRaisedIcon aria-hidden="true" /> : <SpeakerWaveIcon aria-hidden="true" />}
                        {directionLabel}
                      </span>
                      <span className="history-entry__timestamp">
                        <ClockIcon aria-hidden="true" />
                        {formatTimeStamp(entry.createdAt ?? currentSession.startedAt)}
                      </span>
                    </header>
                    <p className="history-entry__text">{entry.text}</p>
                  </article>
                </li>
              )
            })}
          </ol>
        )}
      </Card>

      <ResetHistoryModal
        open={resetDialogOpen}
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={startNewSession}
      />
    </section>
  )
}