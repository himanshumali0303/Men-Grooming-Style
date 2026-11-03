import React, { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import '../styles/site-chrome.css'

const NAV_LINKS = [
  { to: '/', label: 'Find My Style', end: true },
  { to: '/celebrities', label: 'Celebrities' },
  { to: '/favorites', label: 'My Guides' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const hideFooter = ['/', '/find-my-style', '/recommendations', '/favorites'].includes(normalizedPath)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <div className="app-shell min-h-screen">
      <a className="skip-link" href="#main">Skip to main content</a>

      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-logo-link" aria-label="StyleMyLook home">
            <img
              src="/assest/LOGO/logo.png"
              alt="StyleMyLook — Men's Grooming Studio"
              className="app-logo"
            />
          </Link>

          <nav className="app-nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `app-nav-link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="app-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        <div id="mobile-navigation" className={`app-mobile-menu${menuOpen ? ' is-open' : ''}`}>
          <nav aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `app-mobile-link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <div id="main" tabIndex={-1}>
        <Outlet />
      </div>

      {!hideFooter && (
        <footer className="app-footer">
          <div className="app-footer-inner">
            <div className="app-footer-main">
              <div className="app-footer-brand">
                <Link to="/" aria-label="StyleMyLook home">
                  <img
                    src="/assest/LOGO/logo.png"
                    alt="StyleMyLook — Men's Grooming Studio"
                    className="app-footer-logo"
                  />
                </Link>
                <p>Premium grooming consultation, curated for your face shape.</p>
              </div>
              <nav className="app-footer-links" aria-label="Footer navigation">
                <Link to="/">Find My Style</Link>
                <Link to="/celebrities">Celebrities</Link>
                <Link to="/favorites">My Guides</Link>
                <Link to="/about">About</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/privacy-policy">Privacy Policy</Link>
                <Link to="/terms">Terms</Link>
              </nav>
            </div>
            <div className="app-footer-bottom">
              <span>© {new Date().getFullYear()} StyleMyLook</span>
              <span>Suggestions are for informational purposes only.</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
