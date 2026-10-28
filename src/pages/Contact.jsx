import React from 'react'
import { Link } from 'react-router-dom'

export default function Contact() {
  return (
    <main className="bg-[#F7F5F0] min-h-screen text-[#252622]">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Contact</h1>
        <p className="mt-4 text-[#77766F]" style={{ fontFamily: 'Inter' }}>For feedback or questions about StyleMyLook, please reach out via your preferred channel once deployed with your custom domain.</p>
        <p className="mt-2 text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>Update this page with your actual contact details before production.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Tool</Link>
      </section>
    </main>
  )
}
