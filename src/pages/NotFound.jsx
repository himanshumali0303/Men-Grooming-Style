import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="bg-[#F7F5F0] min-h-screen text-[#252622]">
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-4xl sm:text-5xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Page Not Found</h1>
        <p className="mt-4 text-[#77766F]" style={{ fontFamily: 'Inter' }}>The page you are looking for doesn't exist or has been moved.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-[#A9825B] px-4 py-2 text-white" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Go Home</Link>
      </section>
    </main>
  )
}
