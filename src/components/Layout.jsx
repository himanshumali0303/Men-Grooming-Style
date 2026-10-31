import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'

export default function Layout() {
  const { pathname } = useLocation()
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const hideFooter = ['/', '/find-my-style', '/recommendations'].includes(normalizedPath)

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="sticky top-0 z-20 border-b border-[#E8DDCA] bg-[#F7F5F0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex flex-col">
            <span className="text-sm tracking-[0.48em] uppercase" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>FORME</span>
            <span className="text-[10px] tracking-[0.44em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>MEN'S GROOMING STUDIO</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/" className="text-sm text-[#77766F] hover:text-[#252622]" style={{ fontFamily: 'Manrope', fontWeight: 500 }}>Find My Style</Link>
            <Link to="/favorites" className="text-sm text-[#77766F] hover:text-[#252622]" style={{ fontFamily: 'Manrope', fontWeight: 500 }}>My Guides</Link>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex="-1">
        <Outlet />
      </main>
      {!hideFooter && <footer className="mt-10 border-t border-[#E8DDCA] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-sm tracking-[0.48em] uppercase" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>STYLEMYLOOK</span>
              <span className="text-[10px] tracking-[0.44em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>MEN'S GROOMING STUDIO</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>
              <Link to="/" className="hover:text-[#252622]">Find My Style</Link>
              <Link to="/favorites" className="hover:text-[#252622]">My Guides</Link>
              <Link to="/about" className="hover:text-[#252622]">About</Link>
              <Link to="/contact" className="hover:text-[#252622]">Contact</Link>
              <Link to="/privacy-policy" className="hover:text-[#252622]">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-[#252622]">Terms</Link>
            </div>
          </div>
          <div className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>© {new Date().getFullYear()} StyleMyLook. Suggestions are for informational purposes only.</div>
        </div>
      </footer>}
    </div>
  )
}
