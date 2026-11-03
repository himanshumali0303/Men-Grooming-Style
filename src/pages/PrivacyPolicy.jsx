import React from 'react'
import { Link } from 'react-router-dom'

export default function PrivacyPolicy() {
  return (
    <main className="bg-[#0b0b0c] min-h-screen text-[#f5f1e9]">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Privacy Policy</h1>
        <div className="mt-4 space-y-4 text-[#a4a1a0]" style={{ fontFamily: 'Inter' }}>
          <p><strong className="text-[#f5f1e9]">Local processing:</strong> Photo uploads and camera capture are processed in your browser where possible. Images are not uploaded to external servers by default.</p>
          <p><strong className="text-[#f5f1e9]">Storage:</strong> We do not store uploaded photos in localStorage or send them to third parties. Saved configurations (face shape, selected styles) may be stored in your browser via localStorage.</p>
          <p><strong className="text-[#f5f1e9]">Camera:</strong> Camera access is only requested when you click "Open Camera View". Media tracks are stopped when closed or on page unload.</p>
          <p><strong className="text-[#f5f1e9]">Third parties:</strong> Fonts load from Google Fonts. Tailwind may load from CDN in development; production builds use bundled assets. No analytics or advertising scripts are added by default.</p>
          <p><strong className="text-[#f5f1e9]">Changes:</strong> This policy reflects current implementation. Update when adding analytics, ads, or external services.</p>
        </div>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white transition-colors hover:bg-[#8f6a44]" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
