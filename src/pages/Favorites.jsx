import React, { useEffect, useState } from 'react'
import { ArrowLeft, Bookmark, X } from 'lucide-react'
import { useFavorites } from '../hooks/useFavorites.js'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'
import BarberGuideCard from '../components/BarberGuideCard.jsx'
import BeardGuideCard from '../components/BeardGuideCard.jsx'
import { hairstyleRecommendations } from '../data/hairstyleRecommendations.js'
import { beardRecommendations } from '../data/beardRecommendations.js'
import '../styles/my-guides.css'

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

function enrichSavedGuide(item) {
  const source =
    item.type === 'beard'
      ? beardRecommendations.find((beard) => String(beard.id) === String(item.id))
      : hairstyleRecommendations.find((hairstyle) => String(hairstyle.id) === String(item.id))

  if (!source) return item

  const merged = { ...source }
  Object.entries(item).forEach(([key, value]) => {
    const isEmptyArray = Array.isArray(value) && value.length === 0
    const isEmptyObject =
      value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0
    if (value !== undefined && value !== null && value !== '' && !isEmptyArray && !isEmptyObject) {
      merged[key] = value
    }
  })
  merged.faceShape = item.faceShape
  return merged
}

function normalizeHairGuide(item) {
  const faceShape = item.faceShape
  const why =
    item.faceShapeWhy && typeof item.faceShapeWhy === 'object'
      ? item.faceShapeWhy
      : { [faceShape]: item.savedFaceShapeWhy || item.faceShapeWhy || item.whyItSuits || '' }
  const advice =
    item.faceShapeAdvice && typeof item.faceShapeAdvice === 'object'
      ? item.faceShapeAdvice
      : { [faceShape]: item.savedFaceShapeAdvice || item.faceShapeAdvice || '' }

  return {
    ...item,
    whyItSuits: item.savedFaceShapeWhy || item.whyItSuits || '',
    faceShapeWhy: why,
    faceShapeAdvice: advice,
  }
}

function normalizeBeardGuide(item) {
  const faceShape = item.faceShape
  const why =
    item.faceShapeWhy && typeof item.faceShapeWhy === 'object'
      ? item.faceShapeWhy
      : { [faceShape]: item.savedFaceShapeWhy || item.faceShapeWhy || item.whyItSuits || '' }
  const advice =
    typeof item.faceShapeAdvice === 'string'
      ? item.savedFaceShapeAdvice || item.faceShapeAdvice
      : item.savedFaceShapeAdvice || item.faceShapeAdvice?.[faceShape] || ''

  return {
    ...item,
    whyItSuits: item.savedFaceShapeWhy || item.whyItSuits || '',
    faceShapeWhy: why,
    faceShapeAdvice: advice,
  }
}

function SavedGuideImage({ item }) {
  const [imageSrc, setImageSrc] = useState(() => resolveImageSrc(item.imageUrl))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setImageSrc(resolveImageSrc(item.imageUrl))
    setFailed(false)
  }, [item.id, item.type, item.imageUrl])

  if (!imageSrc || failed) {
    return (
      <div className="saved-guide-image-fallback">
        <Bookmark size={28} strokeWidth={1.5} aria-hidden="true" />
        <span>Reference image unavailable</span>
      </div>
    )
  }

  return (
    <img
      src={imageSrc}
      alt={item.name}
      className="saved-guide-image"
      loading="lazy"
      onError={() => {
        if (item.imageUrl && imageSrc !== item.imageUrl) {
          setImageSrc(item.imageUrl)
        } else {
          setFailed(true)
        }
      }}
    />
  )
}

function DeleteDialog({ item, onCancel, onConfirm }) {
  if (!item) return null

  return (
    <div
      className="confirm-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-guide-title"
      >
        <h2 id="remove-guide-title">Remove Saved Guide?</h2>
        <p>
          Are you sure you want to remove this hairstyle guide from My Guides?
          This action cannot be undone.
        </p>
        <div className="confirm-actions">
          <button type="button" className="confirm-cancel" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="confirm-remove" onClick={onConfirm}>
            Yes, Remove
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Favorites() {
  const { favorites, remove } = useFavorites()
  const [detail, setDetail] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const openDetail = (item) => setDetail(item)

  const confirmDelete = () => {
    if (!pendingDelete) return
    remove(pendingDelete.id, pendingDelete.type)
    if (detail?.id === pendingDelete.id && detail?.type === pendingDelete.type) {
      setDetail(null)
    }
    setPendingDelete(null)
  }

  if (detail) {
    const guideItem = enrichSavedGuide(detail)
    const isBeard = detail.type === 'beard'
    return (
      <main className="guides-dark min-h-screen">
      <Seo
        title="My Guides | StyleMyLook"
        description="Your saved hairstyle and beard guides."
        path="/favorites"
        noindex
      />
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <header className="guides-detail-header">
            <button
              type="button"
              className="guides-back-control"
              onClick={() => setDetail(null)}
            >
              <span className="guides-back-icon">
                <ArrowLeft size={18} aria-hidden="true" />
              </span>
              <span>Back to My Guides</span>
            </button>
            <div>
              <span className="guides-eyebrow">SAVED BARBER GUIDE</span>
              <h1 style={{ fontFamily: 'Manrope', fontWeight: 700 }}>{detail.name}</h1>
            </div>
          </header>

          <div className="saved-guide-detail">
            {isBeard ? (
              <BeardGuideCard
                beard={normalizeBeardGuide(guideItem)}
                faceShape={guideItem.faceShape}
                saved
                showSave={false}
              />
            ) : (
              <BarberGuideCard
                hairstyle={normalizeHairGuide(guideItem)}
                faceShape={guideItem.faceShape}
                saved
                showSave={false}
              />
            )}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="guides-dark min-h-screen">
      <Seo
        title="My Guides | StyleMyLook"
        description="Your saved hairstyle and beard guides."
        path="/favorites"
        noindex
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="guides-header">
          <div>
            <span className="guides-eyebrow">SAVED GROOMING GUIDES</span>
            <h1 style={{ fontFamily: 'Manrope', fontWeight: 700 }}>My Guides</h1>
            <p style={{ fontFamily: 'Inter' }}>Saved configurations stored locally.</p>
          </div>
          <Link to="/" className="guides-back-control" aria-label="Back to Flow">
            <span className="guides-back-icon">
              <ArrowLeft size={18} aria-hidden="true" />
            </span>
            <span>Back to Flow</span>
          </Link>
        </header>

        {favorites.length === 0 ? (
          <div className="guides-empty">
            <span className="guides-empty-icon">
              <Bookmark size={30} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h2>No Saved Guides Yet</h2>
            <p>Your saved hairstyle guides will appear here.</p>
            <Link to="/" className="guides-empty-action">
              Find My Style
            </Link>
          </div>
        ) : (
          <div className="saved-guides-grid">
            {favorites.map((item) => {
              const faceShape = FACE_SHAPE_LABELS[item.faceShape] || item.faceShape
              const lengths = formatLengths(item.recommendedLengths)

              return (
                <article
                  key={`${item.type}-${item.id}`}
                  className="saved-guide-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => openDetail(item)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openDetail(item)
                    }
                  }}
                >
                  <div className="saved-guide-media">
                    <SavedGuideImage item={item} />
                    <button
                      type="button"
                      className="saved-guide-delete"
                      aria-label={`Remove ${item.name} from My Guides`}
                      onClick={(event) => {
                        event.stopPropagation()
                        setPendingDelete(item)
                      }}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="saved-guide-body">
                    <div className="saved-guide-title-row">
                      <div>
                        <span className="saved-guide-category">
                          {item.category || (item.type === 'hairstyle' ? 'Hairstyle' : 'Beard Style')}
                        </span>
                        <h3>{item.name}</h3>
                      </div>
                      {faceShape && <span className="saved-guide-shape">{faceShape}</span>}
                    </div>

                    <p className="saved-guide-meta">
                      {item.type === 'hairstyle' ? 'Hairstyle' : 'Beard Style'}
                      {item.maintenance ? ` · ${item.maintenance}` : ''}
                      {item.trimmingFrequency ? ` · ${item.trimmingFrequency}` : ''}
                    </p>

                    {item.description && <p className="saved-guide-description">{item.description}</p>}

                    {item.textureCompatibility && (
                      <p className="saved-guide-note">
                        <strong>Texture:</strong> {item.textureCompatibility}
                      </p>
                    )}
                    {item.growthNote && (
                      <p className="saved-guide-note">
                        <strong>Growth:</strong> {item.growthNote}
                      </p>
                    )}

                    {lengths.length > 0 && (
                      <dl className="saved-guide-lengths">
                        {lengths.slice(0, 4).map(([key, value]) => (
                          <div key={key}>
                            <dt>{LENGTH_LABELS[key] || key}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <span className="saved-guide-open">Open full guide</span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <DeleteDialog
        item={pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </main>
  )
}
