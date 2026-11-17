import React from 'react'
import Seo from '../components/Seo.jsx'
import { ErrorState, LoadingState } from '../components/AsyncState.jsx'
import useCelebrities from '../hooks/useCelebrities.js'
import { resolveMediaUrl } from '../utils/catalog.js'
import '../styles/celebrities.css'

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function CelebrityCard({ celeb, shapeName }) {
  const image = resolveMediaUrl(celeb.imageUrl || celeb.imagePreviewUrl)
  return (
    <div
      role="group"
      className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm"
      aria-label={`${celeb.name}, ${shapeName} face shape`}
    >
      {image ? (
        <img
          src={image}
          alt={`${celeb.name}, ${shapeName} face shape`}
          className="mb-2 aspect-[4/5] w-full rounded-lg border border-gray-200 bg-gray-100 object-contain"
          loading="lazy"
          draggable="false"
        />
      ) : (
        <div
          className="mb-2 flex aspect-[4/5] w-full flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-100 px-2 text-center"
          aria-label={`Photo coming soon for ${celeb.name}`}
        >
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gray-400">
            Photo coming soon
          </span>
        </div>
      )}
      <h3 className="text-sm font-medium leading-snug text-gray-900">{celeb.name}</h3>
      {/* <p className="mt-0.5 text-xs text-gray-500">{shapeName} Face</p> */}
    </div>
  )
}

const CELEBRITIES_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Celebrity Face Shape References',
  description:
    'Celebrity grooming references grouped by face shape for comparison and inspiration.',
}

export default function Celebrities() {
  const { shapes, loading, error } = useCelebrities()

  return (
    <main className="celebrities-page">
      <Seo
        title="Celebrity Face Shape References | StyleMyLook"
        description="Compare celebrity grooming references across oval, round, square, heart and triangle, diamond, and oblong face shapes."
        path="/celebrities"
        jsonLd={CELEBRITIES_JSON_LD}
      />
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <header className="celebrities-header">
          <span className="celebrities-eyebrow">Celebrity Style References</span>
          <h1 className="celebrities-title">Celebrity Face Shapes</h1>
          <p className="celebrities-intro">
            Explore recognizable faces across each face shape and use their grooming
            choices as a visual reference for your own consultation.
          </p>
        </header>

        {loading && shapes.length === 0 && (
          <LoadingState label="Loading celebrity references..." />
        )}
        {error && shapes.length === 0 && (
          <ErrorState message={error.message || 'Celebrity references could not be loaded.'} />
        )}
        <div className="space-y-6">
          {shapes.map((shape) => {
            const headingId = `celebrity-shape-${slugify(shape.name)}`

            return (
              <section key={shape.id} className="space-y-3" aria-labelledby={headingId}>
                <h2
                  id={headingId}
                  className="celebrity-shape-heading border-b border-blue-300 pb-2 text-2xl font-semibold text-blue-700"
                >
                  {shape.name}
                </h2>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 md:gap-6">
                  {shape.celebrities.map((celeb) => (
                    <CelebrityCard
                      key={`${shape.id}-${celeb.name}`}
                      celeb={celeb}
                      // shapeName={shape.name}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </main>
  )
}
