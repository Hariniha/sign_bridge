import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { GSAP_MOTION, prefersReducedMotion } from '../utils/gsapConfig.js'

export function PageContainer({ title, description, children }) {
  const pageRef = useRef(null)
  const reducedMotion = prefersReducedMotion()

  useLayoutEffect(() => {
    if (!pageRef.current) {
      return undefined
    }

    if (reducedMotion) {
      gsap.set(pageRef.current, { opacity: 1, y: 0 })
      return undefined
    }

    const animation = gsap.fromTo(
      pageRef.current,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: GSAP_MOTION.duration.medium,
        ease: GSAP_MOTION.ease.standard,
      },
    )

    return () => animation?.kill()
  }, [reducedMotion, title])

  return (
    <section ref={pageRef} className="page-container" aria-labelledby="view-title">
      <div className="page-container__heading">
        <p className="page-kicker">Current view</p>
        <h1 id="view-title">{title}</h1>
        <p>{description}</p>
      </div>

      <div className="page-container__body">{children}</div>
    </section>
  )
}