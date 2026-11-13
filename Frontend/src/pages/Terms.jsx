import React from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

export default function Terms() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <Seo title="Terms of Use | StyleMyLook" description="Terms and limitations for using StyleMyLook's grooming guidance and tools." path="/terms" />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Terms of Use</h1>
        <div className="mt-4 space-y-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>
          <p>StyleMyLook provides styling suggestions for informational purposes only. Recommendations are not medical, professional, or guaranteed advice.</p>
          <p>You are responsible for how you use the tool and any actions taken based on suggestions.</p>
          <p>The service is provided as-is without warranties. Use at your own discretion.</p>
          <p>Do not misuse camera or upload features. Respect local laws and privacy.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c7a46a]">
          <Link to="/contact" className="hover:text-[#f0d7a2]">Contact</Link>
          <Link to="/privacy-policy" className="hover:text-[#f0d7a2]">Privacy Policy</Link>
          <Link to="/disclaimer" className="hover:text-[#f0d7a2]">Disclaimer</Link>
        </div>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
