import { useEffect, useRef, useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import gsap from 'gsap'
import { Button } from '../components/Button.jsx'
import { IconButton } from '../components/IconButton.jsx'
import { GSAP_MOTION, prefersReducedMotion } from '../utils/gsapConfig.js'

export function Header({ appName, viewOptions, onViewChange, onHomeClick }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileMenuRef = useRef(null)
  const reducedMotion = prefersReducedMotion()

  useEffect(() => {
    if (!mobileMenuRef.current) {
      return undefined
    }

    const duration = reducedMotion ? GSAP_MOTION.duration.instant : menuOpen ? GSAP_MOTION.duration.medium : GSAP_MOTION.duration.fast

    if (menuOpen) {
      gsap.to(mobileMenuRef.current, {
        height: 'auto',
        opacity: 1,
        duration,
        ease: 'power2.out',
      })
    } else {
      gsap.to(mobileMenuRef.current, {
        height: 0,
        opacity: 0,
        duration,
        ease: 'power2.out',
      })
    }

    return undefined
  }, [menuOpen, reducedMotion])

  const handleViewSelect = (viewId) => {
    onViewChange(viewId)
    setMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="shell-row header__inner">
        <button
          type="button"
          className="brand"
          onClick={() => {
            onHomeClick?.()
            setMenuOpen(false)
          }}
          aria-label={`${appName} home`}
        >
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__text">{appName}</span>
        </button>

        <nav className="header__nav header__nav--desktop" aria-label="Primary">
          {viewOptions.map((view) => (
            <Button
              key={view.id}
              variant={view.isActive ? 'primary' : 'ghost'}
              onClick={() => handleViewSelect(view.id)}
              aria-current={view.isActive ? 'page' : undefined}
            >
              {view.label}
            </Button>
          ))}
        </nav>

        <IconButton
          className="header__menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? <XMarkIcon aria-hidden="true" /> : <Bars3Icon aria-hidden="true" />}
        </IconButton>
      </div>

      <div
        ref={mobileMenuRef}
        id="mobile-navigation"
        className="header__mobile-menu"
        aria-hidden={!menuOpen}
      >
        <nav className="header__nav header__nav--mobile" aria-label="Primary mobile">
          {viewOptions.map((view) => (
            <button
              key={view.id}
              type="button"
              className={`header__link ${view.isActive ? 'header__link--active' : ''}`}
              onClick={() => handleViewSelect(view.id)}
              aria-current={view.isActive ? 'page' : undefined}
            >
              <span>{view.label}</span>
              <small>{view.description}</small>
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}