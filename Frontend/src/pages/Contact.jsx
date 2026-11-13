import React from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

export default function Contact() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <Seo title="Contact | StyleMyLook" description="Contact information and support details for StyleMyLook." path="/contact" />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Contact</h1>
        <p className="mt-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>StyleMyLook is preparing its public launch. A monitored contact address will be published here before the site goes live.</p>
        <p className="mt-2 text-sm text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>For privacy or content corrections, include the page URL and the specific detail that needs review.</p>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c7a46a]">
          <Link to="/about" className="hover:text-[#f0d7a2]">About</Link>
          <Link to="/privacy-policy" className="hover:text-[#f0d7a2]">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-[#f0d7a2]">Terms of Use</Link>
          <Link to="/disclaimer" className="hover:text-[#f0d7a2]">Disclaimer</Link>
        </div>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
