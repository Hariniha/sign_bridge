import { useMemo, useState } from 'react'
import { AppShell } from './layouts/AppShell.jsx'
import { Footer } from './layouts/Footer.jsx'
import { Header } from './layouts/Header.jsx'
import { LandingView } from './features/landing/LandingView.jsx'
import { PageContainer } from './layouts/PageContainer.jsx'
import { HistoryView } from './features/history/HistoryView.jsx'
import { PracticeView } from './features/practice/PracticeView.jsx'
import { SignToTextView } from './features/sign-to-text/SignToTextView.jsx'
import { SpeechToTextView } from './features/speech-to-text/SpeechToTextView.jsx'
import './App.css'

const VIEWS = {
  landing: {
    id: 'landing',
    label: 'Welcome',
    description: 'Start with a mode that fits the conversation.',
  },
  signToText: {
    id: 'signToText',
    label: 'Sign-to-Text',
    description: 'Convert signing into text and speech.',
  },
  speechToText: {
    id: 'speechToText',
    label: 'Speech-to-Text',
    description: 'Turn spoken input into large captions.',
  },
  practice: {
    id: 'practice',
    label: 'Practice',
    description: 'Rehearse signs with guided feedback.',
  },
  history: {
    id: 'history',
    label: 'History',
    description: 'Review the current session timeline.',
  },
}

const VIEW_ORDER = ['signToText', 'speechToText', 'practice', 'history']

function App() {
  const [activeView, setActiveView] = useState('landing')

  const viewOptions = useMemo(
    () =>
      VIEW_ORDER.map((viewKey) => ({
        ...VIEWS[viewKey],
        isActive: viewKey === activeView,
      })),
    [activeView],
  )

  const viewContent = {
    landing: <LandingView onViewChange={setActiveView} />,
    signToText: <SignToTextView />,
    speechToText: <SpeechToTextView />,
    practice: <PracticeView />,
    history: <HistoryView />,
  }

  // A state-driven shell keeps the app static and client-only, which is simpler
  // for a single-session communication workspace than introducing router state.
  return (
    <AppShell
      header={
        <Header
          appName="SignBridge"
          viewOptions={viewOptions}
          onViewChange={setActiveView}
          onHomeClick={() => setActiveView('landing')}
        />
      }
      footer={<Footer />}
    >
      {activeView === 'landing' ? (
        viewContent.landing
      ) : (
        <PageContainer title={VIEWS[activeView].label} description={VIEWS[activeView].description}>
          {viewContent[activeView]}
        </PageContainer>
      )}
    </AppShell>
  )
}

export default App
