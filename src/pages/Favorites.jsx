import React from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { Link } from 'react-router-dom'

const FACE_SHAPE_LABELS = {
  oval: 'Oval',
  round: 'Round',
  square: 'Square',
  heart: 'Heart',
  diamond: 'Diamond',
  oblong: 'Oblong',
}

const LENGTH_LABELS = {
  top: 'Top',
  front: 'Front',
  sides: 'Sides',
  back: 'Back',
  structure: 'Structure',
  volume: 'Volume',
  textureFinish: 'Finish',
  overall: 'Overall',
  cheek: 'Cheek',
  sideburns: 'Sideburns',
  jawline: 'Jawline',
  chin: 'Chin',
  moustache: 'Moustache',
  outline: 'Outline',
}

function resolveImageSrc(path) {
  if (!path) return ''
  return path.startsWith('/assets/') ? path.replace('/assets/', '/assest/') : path
}

function formatLengths(lengths) {
  if (!lengths || typeof lengths !== 'object') return []
  return Object.entries(lengths).filter(([, value]) => Boolean(value))
}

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
          {favorites.map((item) => {
            const imageSrc = resolveImageSrc(item.imageUrl)
            const lengths = formatLengths(item.recommendedLengths)
            const faceShape = FACE_SHAPE_LABELS[item.faceShape] || item.faceShape

            return (
              <article key={item.id + item.type} className="overflow-hidden rounded-2xl border border-[#E8DDCA] bg-white shadow-sm">
                {imageSrc ? (
                  <div className="h-40 w-full bg-[#EEE9DF]">
                    <img
                      src={imageSrc}
                      alt={item.name}
                      className="h-40 w-full object-cover"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex h-40 w-full items-center justify-center bg-[#EEE9DF] text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>
                    Reference image unavailable
                  </div>
                )}
                <div className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>
                        {item.category || (item.type === 'hairstyle' ? 'Hairstyle' : 'Beard Style')}
                      </span>
                      <h3 className="text-lg" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>{item.name}</h3>
                    </div>
                    {faceShape && (
                      <span className="rounded-full border border-[#A9825B]/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>
                        {faceShape}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>
                    {item.type === 'hairstyle' ? 'Hairstyle' : 'Beard Style'}
                    {item.maintenance ? ` · ${item.maintenance}` : ''}
                    {item.trimmingFrequency ? ` · ${item.trimmingFrequency}` : ''}
                  </p>
                  {item.description && (
                    <p className="text-sm text-[#4F514C]" style={{ fontFamily: 'Inter' }}>{item.description}</p>
                  )}
                  {item.textureCompatibility && (
                    <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>
                      <strong className="text-[#A9825B]">Texture:</strong> {item.textureCompatibility}
                    </p>
                  )}
                  {item.growthNote && (
                    <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>
                      <strong className="text-[#A9825B]">Growth:</strong> {item.growthNote}
                    </p>
                  )}
                  {lengths.length > 0 && (
                    <dl className="mt-1 grid grid-cols-2 gap-2">
                      {lengths.slice(0, 6).map(([key, value]) => (
                        <div key={key} className="rounded-lg border border-[#E8DDCA] px-2 py-1.5">
                          <dt className="text-[9px] uppercase tracking-[0.1em] text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>{LENGTH_LABELS[key] || key}</dt>
                          <dd className="text-xs text-[#4F514C]" style={{ fontFamily: 'Inter' }}>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </article>
            )
          })}
          {favorites.length === 0 && <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>No saved guides yet.</p>}
        </div>
      </section>
    </main>
  )
}
