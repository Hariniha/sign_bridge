import { useLayoutEffect, useRef } from 'react'
import {
  AcademicCapIcon,
  ClockIcon,
  HandRaisedIcon,
  SpeakerWaveIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline'
import gsap from 'gsap'
import { GSAP_MOTION, prefersReducedMotion } from '../../utils/gsapConfig.js'
import './landing.css'

const MODE_CARDS = [
  {
    id: 'signToText',
    title: 'Sign-to-Text',
    description: 'Translate webcam-visible signing into readable text and spoken output.',
    Icon: HandRaisedIcon,
  },
  {
    id: 'speechToText',
    title: 'Speech-to-Text',
    description: 'Turn spoken language into large, easy-to-follow live captions.',
    Icon: SpeakerWaveIcon,
  },
  {
    id: 'practice',
    title: 'Practice',
    description: 'Rehearse common signs with calm feedback and local progress tracking.',
    Icon: AcademicCapIcon,
  },
  {
    id: 'history',
    title: 'History',
    description: 'Review the current conversation in order, without losing context.',
    Icon: ClockIcon,
  },
]

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Choose a mode',
    text: 'Start with signing, speech, practice, or history depending on the moment.',
  },
  {
    step: '2',
    title: 'Grant access',
    text: 'Allow the camera or microphone only when that mode needs it.',
  },
  {
    step: '3',
    title: 'Communicate in real time',
    text: 'Read, speak, and review the conversation as it unfolds locally in the browser.',
  },
]

function HeroGraphic() {
  return (
    <svg
      className="landing-hero__graphic"
      viewBox="0 0 360 280"
      role="img"
      aria-label="Abstract hand landmark motif"
    >
      <rect x="42" y="32" width="276" height="216" rx="32" fill="var(--color-surface-elevated)" />
      <rect x="61" y="53" width="238" height="174" rx="24" fill="none" stroke="var(--color-border)" />
      <path
        d="M123 198c-12-18-11-42 5-57l24-24c5-5 13-5 18 0l12 12c6 6 9 14 9 23v10"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M175 152c0-18 12-34 29-39 9-3 18 4 18 13v58"
        fill="none"
        stroke="var(--color-text-secondary)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M203 174c0-15 9-28 22-34 8-4 17 1 17 9v44"
        fill="none"
        stroke="var(--color-text-muted)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M239 187c0-13 8-23 18-28 7-3 15 1 15 8v28"
        fill="none"
        stroke="var(--color-border)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M119 188h103"
        fill="none"
        stroke="var(--color-border)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="142" cy="122" r="8" fill="var(--color-accent)" />
      <circle cx="165" cy="106" r="8" fill="var(--color-text-secondary)" />
      <circle cx="191" cy="104" r="8" fill="var(--color-text-muted)" />
      <circle cx="216" cy="109" r="8" fill="var(--color-border)" />
      <circle cx="153" cy="160" r="7" fill="var(--color-success)" />
      <circle cx="193" cy="160" r="7" fill="var(--color-warning)" />
      <circle cx="229" cy="168" r="7" fill="var(--color-danger)" />
    </svg>
  )
}

export function LandingView({ onViewChange }) {
  const rootRef = useRef(null)
  const heroRef = useRef(null)
  const actionRef = useRef(null)
  const cardRefs = useRef([])
  const howRef = useRef(null)
  const stepRefs = useRef([])

  useLayoutEffect(() => {
    const reducedMotion = prefersReducedMotion()

    const cardElements = cardRefs.current.filter(Boolean)
    const stepElements = stepRefs.current.filter(Boolean)

    if (reducedMotion) {
      gsap.set([heroRef.current, actionRef.current, ...cardElements, howRef.current, ...stepElements], {
        opacity: 1,
        y: 0,
      })
      return undefined
    }

    const introTargets = [heroRef.current, actionRef.current].filter(Boolean)

    const introTimeline = gsap.timeline({ defaults: { ease: GSAP_MOTION.ease.standard } })

    introTimeline.fromTo(
      introTargets,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: GSAP_MOTION.duration.intro, stagger: GSAP_MOTION.stagger.regular },
    )

    introTimeline.fromTo(
      cardElements,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: GSAP_MOTION.duration.page, stagger: GSAP_MOTION.stagger.regular },
      '-=0.05',
    )

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return
          }

          gsap.fromTo(
            stepElements,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: GSAP_MOTION.duration.medium,
              stagger: GSAP_MOTION.stagger.regular,
              ease: GSAP_MOTION.ease.standard,
            },
          )
          observer.disconnect()
        })
      },
      { threshold: 0.2 },
    )

    if (howRef.current) {
      observer.observe(howRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const assignCardRef = (index) => (element) => {
    cardRefs.current[index] = element
  }

  const assignStepRef = (index) => (element) => {
    stepRefs.current[index] = element
  }

  return (
    <main className="landing" ref={rootRef}>
      <section className="landing-hero shell-row">
        <div className="landing-hero__copy" ref={heroRef}>
          <p className="landing-kicker">Real-time communication, built to stay calm</p>
          <h1>SignBridge turns signing and speech into one shared conversation.</h1>
          <p className="landing-lede">
            Start in the mode that fits the moment, keep the exchange local to the browser,
            and move naturally between sign, captions, and practice.
          </p>

          <div className="landing-actions" ref={actionRef}>
            <button type="button" className="button button--primary" onClick={() => onViewChange('signToText')}>
              Start Sign-to-Text
            </button>
            <button type="button" className="landing-link" onClick={() => onViewChange('practice')}>
              Practice first
              <ArrowRightIcon aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="landing-hero__art" aria-hidden="true">
          <HeroGraphic />
        </div>
      </section>

      <section className="landing-modes shell-row" aria-label="Choose a mode">
        {MODE_CARDS.map((card, index) => {
          const Icon = card.Icon

          return (
            <button
              type="button"
              key={card.id}
              ref={assignCardRef(index)}
              className="mode-card"
              onClick={() => onViewChange(card.id)}
              aria-label={`Open ${card.title}`}
            >
              <span className="mode-card__icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="mode-card__content">
                <strong>{card.title}</strong>
                <span>{card.description}</span>
              </span>
            </button>
          )
        })}
      </section>

      <section className="how-it-works shell-row" ref={howRef} aria-label="How it works">
        <div className="landing-section-heading">
          <p className="landing-kicker">How it works</p>
          <h2>Three steps to a clearer conversation.</h2>
        </div>

        <div className="how-it-works__grid">
          {HOW_IT_WORKS.map((step, index) => (
            <article className="how-card" key={step.step} ref={assignStepRef(index)}>
              <span className="how-card__step">{step.step}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}