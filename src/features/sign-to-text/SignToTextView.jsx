import { Card } from '../../components/Card.jsx'
import { WebcamView } from './WebcamView.jsx'
import './sign-to-text.css'

export function SignToTextView() {
  return (
    <section className="sign-to-text">
      <div className="sign-to-text__intro">
        <p className="page-kicker">Live sign capture</p>
        <h2>Keep the camera feed calm, readable, and centered on the moment.</h2>
        <p>
          SignBridge keeps hand tracking local to the browser and displays the live overlay as a calm guide,
          so you can focus on the conversation rather than the technology.
        </p>
      </div>

      <div className="sign-to-text__layout">
        <WebcamView />

        <Card title="How to use it" description="The camera view is designed for steady, visible signing in everyday settings.">
          <div className="sign-to-text__note">
            <p>
              Hold your hand in frame, keep the pose deliberate, and let the app surface the best match it can
              confirm from the current session context.
            </p>
          </div>
        </Card>
      </div>
    </section>
  )
}