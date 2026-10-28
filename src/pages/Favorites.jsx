import React from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { Link } from 'react-router-dom'

export default function Favorites() {
  const { favorites, clear } = useFavorites()

  return (
    <main className="bg-[#F7F5F0] min-h-screen text-[#252622]">
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-2">
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>PORTABLE BLUEPRINT EXPORT</span>
          <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>My Guides</h1>
          <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>Saved configurations stored locally.</p>
        </header>
        <div className="mb-6 flex flex-wrap gap-3">
          <button onClick={clear} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-2" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Clear guides</button>
          <Link to="/" className="rounded-xl bg-[#A9825B] px-4 py-2 text-white" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Back to Flow</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((item) => (
            <article key={item.id + item.type} className="rounded-2xl border border-[#E8DDCA] bg-white p-4 shadow-sm">
              <h3 className="text-lg" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>{item.name}</h3>
              <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{item.type === 'hairstyle' ? 'Hairstyle' : 'Beard Style'}</p>
            </article>
          ))}
          {favorites.length === 0 && <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>No saved guides yet.</p>}
        </div>
      </section>
    </main>
  )
}
