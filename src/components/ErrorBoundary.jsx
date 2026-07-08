import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary'
import { Card } from './Card.jsx'
import { Button } from './Button.jsx'

function Fallback({ error, resetErrorBoundary }) {
  return (
    <div className="shell-row">
      <Card title="Something interrupted the experience" description="SignBridge recovered the app shell so you can try again calmly.">
        <div className="camera-state" role="alert">
          <div className="camera-state__content">
            <strong>We hit an unexpected issue.</strong>
            <p>{error?.message ?? 'Please refresh the page and try again.'}</p>
          </div>
          <Button onClick={resetErrorBoundary}>Try again</Button>
        </div>
      </Card>
    </div>
  )
}

export function ErrorBoundary({ children }) {
  return (
    <ReactErrorBoundary FallbackComponent={Fallback} onReset={() => window.location.reload()}>
      {children}
    </ReactErrorBoundary>
  )
}
