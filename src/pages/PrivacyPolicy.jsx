import React from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

export default function PrivacyPolicy() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <Seo title="Privacy Policy | StyleMyLook" description="How StyleMyLook handles photos, camera access, local storage, and third-party resources." path="/privacy-policy" />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Privacy Policy</h1>
        <div className="mt-4 space-y-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>
          <p><strong className="text-[#f5f1e9]">Local processing:</strong> Photo uploads and camera capture are processed in your browser where possible. Images are not uploaded to external servers by default.</p>
          <p><strong className="text-[#f5f1e9]">Storage:</strong> We do not store uploaded photos in localStorage or send them to third parties. Saved configurations (face shape, selected styles) may be stored in your browser via localStorage.</p>
          <p><strong className="text-[#f5f1e9]">Camera:</strong> Camera access is only requested when you click "Open Camera View". Media tracks are stopped when closed or on page unload.</p>
          <p><strong className="text-[#f5f1e9]">Third parties:</strong> Fonts load from Google Fonts. Tailwind utility styles load from the Tailwind CDN. These services may receive standard request data such as IP address and browser information.</p>
          <p><strong className="text-[#f5f1e9]">Advertising:</strong> No advertising scripts are currently active. If advertising is introduced, this policy will be updated to explain the provider, cookies, and available controls.</p>
          <p><strong className="text-[#f5f1e9]">Changes:</strong> This policy reflects the current implementation and will be updated when analytics, advertising, or other external services are added.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c7a46a]">
          <Link to="/contact" className="hover:text-[#f0d7a2]">Contact</Link>
          <Link to="/terms" className="hover:text-[#f0d7a2]">Terms of Use</Link>
          <Link to="/disclaimer" className="hover:text-[#f0d7a2]">Disclaimer</Link>
        </div>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
