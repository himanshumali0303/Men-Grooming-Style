import React from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

export default function About() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <Seo title="About StyleMyLook" description="Learn how StyleMyLook approaches men's hairstyle and beard guidance, local photo processing, and face-shape recommendations." path="/about" />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>About StyleMyLook</h1>
        <p className="mt-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>StyleMyLook is a browser-based men's grooming consultation tool that helps find hairstyles and beard styles suited to your face shape. You can upload a photo or use your camera for face-shape detection, browse personalized recommendations, view a barber-ready guide, save configurations, and print or export them.</p>
        <p className="mt-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>Face shape detection runs locally in your browser where possible. Recommendations are based on styling categories, not medical diagnoses.</p>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c7a46a]">
          <Link to="/contact" className="hover:text-[#f0d7a2]">Contact</Link>
          <Link to="/privacy-policy" className="hover:text-[#f0d7a2]">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-[#f0d7a2]">Terms of Use</Link>
          <Link to="/disclaimer" className="hover:text-[#f0d7a2]">Disclaimer</Link>
        </div>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
