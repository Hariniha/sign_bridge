export const GSAP_MOTION = {
  ease: {
    standard: 'power2.out',
    gentle: 'power1.out',
    calm: 'sine.inOut',
  },
  duration: {
    instant: 0.01,
    fast: 0.18,
    medium: 0.24,
    page: 0.28,
    intro: 0.34,
    pulse: 0.9,
  },
  stagger: {
    compact: 0.08,
    regular: 0.1,
  },
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
