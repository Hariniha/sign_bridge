export function CaptionDisplay({ text, interimText }) {
  return (
    <div className="caption-display" aria-live="polite" aria-atomic="true">
      <p className="caption-display__final">{text || 'Press start to begin listening.'}</p>
      {interimText ? <p className="caption-display__interim">{interimText}</p> : null}
    </div>
  )
}