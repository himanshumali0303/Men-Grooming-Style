import React, { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Bookmark, X } from 'lucide-react'
import { useFavorites } from '../hooks/useFavorites.js'
import { Link } from 'react-router-dom'
import AccessBadge from '../components/AccessBadge.jsx'
import { ErrorState, LoadingState } from '../components/AsyncState.jsx'
import Seo from '../components/Seo.jsx'
import BarberGuideCard from '../components/BarberGuideCard.jsx'
import BeardGuideCard from '../components/BeardGuideCard.jsx'
import LockedGuidePanel from '../components/LockedGuidePanel.jsx'
import useCatalogueList from '../hooks/useCatalogueList.js'
import useStyleDetail from '../hooks/useStyleDetail.js'
import { resolveMediaUrl } from '../utils/catalog.js'
import '../styles/my-guides.css'

const FACE_SHAPE_LABELS = {
  oval: 'Oval',
  round: 'Round',
  square: 'Square',
  heart: 'Heart',
  diamond: 'Diamond',
  oblong: 'Oblong',
  triangle: 'Triangle',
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
  return resolveMediaUrl(path)
}

function formatLengths(lengths) {
  if (!lengths || typeof lengths !== 'object') return []
  return Object.entries(lengths).filter(([, value]) => Boolean(value))
}

function buildCatalogueIndex(items) {
  const index = new Map()
  items.forEach((item) => {
    if (item.id) index.set(`id:${item.id}`, item)
    if (item.recommendationId) {
      index.set(`id:${item.recommendationId}`, item)
    }
    if (item.slug) index.set(`slug:${item.slug}`, item)
    ;(item.sourceIds || []).forEach((sourceId) => {
      index.set(`id:${sourceId}`, item)
    })
  })
  return index
}

function findSavedSummary(item, index) {
  return (
    index.get(`id:${item.recommendationId || item.id}`) ||
    index.get(`slug:${item.slug}`) ||
    null
  )
}

function mergeSavedItem(item, summary) {
  if (!summary) return item
  return {
    ...item,
    ...summary,
    id: item.id || summary.id,
    recommendationId:
      item.recommendationId || item.id || summary.recommendationId,
    type: item.type || summary.type,
    faceShape: item.faceShape || summary.faceShape,
    imageUrl: item.imageUrl || summary.imageUrl,
    media: item.media?.front ? item.media : summary.media,
    savedAt: item.savedAt,
  }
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
  const hairstyleCatalogue = useCatalogueList('hairstyle')
  const beardCatalogue = useCatalogueList('beard')
  const catalogueIndexes = useMemo(
    () => ({
      hairstyle: buildCatalogueIndex(hairstyleCatalogue.items),
      beard: buildCatalogueIndex(beardCatalogue.items),
    }),
    [hairstyleCatalogue.items, beardCatalogue.items],
  )
  const detailSummary = detail
    ? findSavedSummary(
        detail,
        detail.type === 'beard'
          ? catalogueIndexes.beard
          : catalogueIndexes.hairstyle,
      )
    : null
  const detailType = detail?.type === 'beard' ? 'beard' : 'hairstyle'
  const savedDetail = useStyleDetail(
    detail ? detailType : null,
    detailSummary?.slug || detail?.slug,
    detail?.faceShape || detailSummary?.faceShape || '',
  )

  const openDetail = (item) => setDetail(item)

  const confirmDelete = () => {
    if (!pendingDelete) return
    remove(pendingDelete.id, pendingDelete.type)
    if (detail?.id === pendingDelete.id && detail?.type === pendingDelete.type) {
      setDetail(null)
    }
    setPendingDelete(null)
  }

  const displayFavorites = favorites.map((item) =>
    mergeSavedItem(
      item,
      findSavedSummary(
        item,
        item.type === 'beard'
          ? catalogueIndexes.beard
          : catalogueIndexes.hairstyle,
      ),
    ),
  )

  if (detail) {
    const serverLocked = savedDetail.data?.access?.state === 'locked'
    const canUseLocalFallback =
      !savedDetail.loading &&
      (!savedDetail.error ||
        savedDetail.error.status === 404 ||
        savedDetail.error.status === 0)
    const localGuide =
      detailType === 'beard'
        ? normalizeBeardGuide(detail)
        : normalizeHairGuide(detail)
    const guideItem = savedDetail.data && !serverLocked
      ? savedDetail.data
      : canUseLocalFallback
        ? localGuide
        : null
    const isBeard = (guideItem?.type || detailType) === 'beard'
    const display = mergeSavedItem(detail, detailSummary)
    const faceShape = guideItem?.faceShape || detail.faceShape || detailSummary?.faceShape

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
              <div className="saved-guide-detail-title">
                <h1 style={{ fontFamily: 'Manrope', fontWeight: 700 }}>
                  {display.name}
                </h1>
                <AccessBadge access={savedDetail.data?.access} />
              </div>
            </div>
          </header>

          <div className="saved-guide-detail">
            {savedDetail.loading ? (
              <LoadingState label="Loading your saved barber guide..." />
            ) : savedDetail.error && !canUseLocalFallback ? (
              <ErrorState
                message={
                  savedDetail.error.message ||
                  'This saved guide could not be loaded.'
                }
                onRetry={savedDetail.reload}
              />
            ) : serverLocked ? (
              <LockedGuidePanel
                access={savedDetail.data.access}
                faceShape={faceShape}
              />
            ) : guideItem ? (
              isBeard ? (
                <BeardGuideCard
                  beard={normalizeBeardGuide(guideItem)}
                  faceShape={faceShape}
                  saved
                  showSave={false}
                />
              ) : (
                <BarberGuideCard
                  hairstyle={normalizeHairGuide(guideItem)}
                  faceShape={faceShape}
                  saved
                  showSave={false}
                />
              )
            ) : null}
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
            {displayFavorites.map((item) => {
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
                      <div className="saved-guide-tags">
                        {faceShape && (
                          <span className="saved-guide-shape">{faceShape}</span>
                        )}
                        <AccessBadge access={item.access} compact />
                      </div>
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
