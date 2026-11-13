import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { getHairstyleById, getBeardStyleById } from '../utils/recommendationEngine.js'
import { useFavorites } from '../hooks/useFavorites.js'

export default function StyleDetail({ type }) {
  const { id } = useParams()
  const item = type === 'hairstyle' ? getHairstyleById(id) : getBeardStyleById(id)
  const { toggle, isFavorite } = useFavorites()

  if (!item) {
    return (
      <section className="section">
        <header className="section-header">
          <h1 className="section-heading">Style not found</h1>
          <p className="section-subheading">This style ID is not in the local dataset.</p>
          <Link className="btn btn-ghost" to={type === 'hairstyle' ? '/hairstyles' : '/beard-styles'}>Back to catalog</Link>
        </header>
      </section>
    )
  }

  const fav = isFavorite(item.id, type)

  return (
    <section className="section detail">
      <div className="detail-grid">
        <div className="detail-media">
          <img src={item.imageUrl} alt={item.name} />
        </div>
        <div className="detail-content">
          <span className="eyebrow">{type === 'hairstyle' ? 'Hairstyle' : 'Beard Style'}</span>
          <h1 className="section-heading">{item.name}</h1>
          <p className="section-subheading">{item.description}</p>
          <div className="detail-actions">
            <button className="btn btn-primary" onClick={() => toggle({ id: item.id, type, name: item.name })}>{fav ? 'Remove from Favorites' : 'Add to Favorites'}</button>
            <Link className="btn btn-ghost" to="/barber-instructions">Show This to My Barber</Link>
          </div>
          <div className="detail-block">
            <h2>Suitability</h2>
            <p>{item.suitability || 'Explainable recommendation based on face shape and proportions.'}</p>
            <p>Suitable face shapes: {(item.faceShapes || []).join(', ')}</p>
          </div>
          {type === 'hairstyle' && (
            <>
              <div className="detail-block">
                <h2>Grooming Details</h2>
                <ul>
                  <li>Hair texture: {(item.hairTextures || []).join(', ')}</li>
                  <li>Length: {item.hairLength}</li>
                  <li>Fade type: {item.fadeType}</li>
                  <li>Top/Side: {item.topLength} / {item.sideLength}</li>
                  <li>Styling difficulty: {item.stylingDifficulty}</li>
                  <li>Maintenance: {item.maintenance}</li>
                </ul>
              </div>
              <div className="detail-block">
                <h2>Styling Instructions</h2>
                <ul>{(item.stylingInstructions || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
                <p>Products: {(item.stylingProducts || []).join(', ')}</p>
              </div>
            </>
          )}
          {type === 'beard' && (
            <>
              <div className="detail-block">
                <h2>Grooming Details</h2>
                <ul>
                  <li>Beard length: {item.beardLength}</li>
                  <li>Cheek line: {item.cheekLine}</li>
                  <li>Neckline: {item.neckline}</li>
                  <li>Sideburn blending: {item.sideburnBlending}</li>
                  <li>Mustache: {item.mustacheGuidance}</li>
                  <li>Maintenance: {item.maintenanceFrequency} ({item.maintenance})</li>
                </ul>
              </div>
            </>
          )}
          <div className="detail-block">
            <h2>Barber Instructions</h2>
            <ul>{(item.barberInstructions || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
            <p><small>Measurements are approximate. Confirm based on hair texture, density, hairline, and preferences.</small></p>
          </div>
        </div>
      </div>
    </section>
  )
}
