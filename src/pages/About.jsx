import React from 'react'
import { Link } from 'react-router-dom'

export default function About() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>About StyleMyLook</h1>
        <p className="mt-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>StyleMyLook is a browser-based men's grooming consultation tool that helps find hairstyles and beard styles suited to your face shape. You can upload a photo or use your camera for face-shape detection, browse personalized recommendations, view a barber-ready guide, save configurations, and print or export them.</p>
        <p className="mt-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>Face shape detection runs locally in your browser where possible. Recommendations are based on styling categories, not medical diagnoses.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
