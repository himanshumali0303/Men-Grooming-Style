import React, { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import useSiteAssets from '../hooks/useSiteAssets.js'
import '../styles/site-chrome.css'

const NAV_LINKS = [
  { to: '/', label: 'Find My Style', end: true },
  { to: '/hairstyles', label: 'Hairstyles' },
  { to: '/beard-styles', label: 'Beards' },
  { to: '/celebrities', label: 'Celebrities' },
  { to: '/favorites', label: 'My Guides' },
  { to: '/about', label: 'About' },
]

const COMPANY_LINKS = [
  { to: '/contact', label: 'Contact' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/disclaimer', label: 'Disclaimer' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const { user, openAccount } = useAuth()
  const { assets } = useSiteAssets()
  const logo = assets['site.logo']?.imageUrl
  const [menuOpen, setMenuOpen] = useState(false)
  const navLinks = user?.isStaff
    ? [...NAV_LINKS, { to: '/dashboard', label: 'Dashboard' }]
    : NAV_LINKS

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
            {logo ? (
              <img
                src={logo}
                alt="StyleMyLook — Men's Grooming Studio"
                className="app-logo"
              />
            ) : (
              <span className="app-logo-fallback">StyleMyLook</span>
            )}
          </Link>

          <nav className="app-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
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

          <div className="app-header-actions">
            <Link to="/admin" className="app-account-btn app-admin-btn">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
            <button
              type="button"
              className="app-account-btn"
              onClick={openAccount}
              aria-haspopup="dialog"
            >
              <UserRound size={15} aria-hidden="true" />
              <span>
                {user
                  ? user.displayName?.trim().split(/\s+/)[0] ||
                    user.email?.split('@')[0] ||
                    'Account'
                  : 'Sign in'}
              </span>
            </button>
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
        </div>

        <div id="mobile-navigation" className={`app-mobile-menu${menuOpen ? ' is-open' : ''}`}>
          <nav aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `app-mobile-link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
            <span className="app-mobile-group-label">Admin</span>
            <Link
              to="/admin"
              className="app-mobile-link app-mobile-link-button"
              onClick={() => setMenuOpen(false)}
            >
              Admin Panel
            </Link>
            <span className="app-mobile-group-label">Account</span>
            <button
              type="button"
              className="app-mobile-link app-mobile-link-button"
              onClick={() => {
                setMenuOpen(false)
                openAccount()
              }}
            >
              {user ? 'My account' : 'Sign in / Create account'}
            </button>
            <span className="app-mobile-group-label">Company</span>
            {COMPANY_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `app-mobile-link app-mobile-link-secondary${isActive ? ' is-active' : ''}`
                }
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


    </div>
  )
}
