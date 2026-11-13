import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getHairstyles, getBeardStyles } from '../utils/recommendationEngine.js'

export default function Recommendations() {
  const [params] = useSearchParams()
  const faceShape = params.get('faceShape') || ''
  const [tab, setTab] = useState('hairstyles')
  const [query, setQuery] = useState('')
  const [hairTexture, setHairTexture] = useState('')
  const [hairLength, setHairLength] = useState('')
  const [fadeType, setFadeType] = useState('')
  const [maintenance, setMaintenance] = useState('')

  const hair = useMemo(() => getHairstyles({ faceShape, hairTexture, hairLength, fadeType, maintenance, query }), [faceShape, hairTexture, hairLength, fadeType, maintenance, query])
  const beard = useMemo(() => getBeardStyles({ faceShape, maintenance, query }), [faceShape, maintenance, query])

  return (
    <section className="section">
      <header className="section-header">
        <span className="eyebrow" style={{ fontFamily: 'var(--font-label)' }}>Find My Style</span>
        <h1 className="section-heading">Personalized Recommendations</h1>
        <p className="section-subheading">Tailored to your selected face shape with explainable suggestions. Select a style to view barber instructions.</p>
      </header>
      <div className="rec-toolbar">
        <div className="rec-tabs">
          <button className={tab === 'hairstyles' ? 'rec-tab active' : 'rec-tab'} onClick={() => setTab('hairstyles')}>Hairstyles</button>
          <button className={tab === 'beard' ? 'rec-tab active' : 'rec-tab'} onClick={() => setTab('beard')}>Beard Styles</button>
        </div>
        <input className="rec-search" placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {tab === 'hairstyles' && (
        <div className="rec-filters">
          <select value={hairTexture} onChange={(e) => setHairTexture(e.target.value)}>
            <option value="">Hair texture</option>
            <option value="straight">Straight</option>
            <option value="wavy">Wavy</option>
            <option value="curly">Curly</option>
            <option value="coily">Coily</option>
          </select>
          <select value={hairLength} onChange={(e) => setHairLength(e.target.value)}>
            <option value="">Hair length</option>
            <option value="short">Short</option>
            <option value="medium">Medium</option>
            <option value="long">Long</option>
          </select>
          <select value={fadeType} onChange={(e) => setFadeType(e.target.value)}>
            <option value="">Fade type</option>
            <option value="none">None</option>
            <option value="low">Low</option>
            <option value="mid">Mid</option>
            <option value="high">High</option>
            <option value="taper">Taper</option>
          </select>
          <select value={maintenance} onChange={(e) => setMaintenance(e.target.value)}>
            <option value="">Maintenance</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="medium-high">Medium-high</option>
            <option value="high">High</option>
          </select>
          <button className="btn btn-ghost" onClick={() => { setHairTexture(''); setHairLength(''); setFadeType(''); setMaintenance(''); setQuery(''); }}>Clear filters</button>
        </div>
      )}
      {tab === 'hairstyles' && (
        <div className="rec-grid">
          {hair.map((item) => (
            <article key={item.id} className="rec-card" style={{ background: 'var(--gradient-card)', borderColor: 'var(--border)' }}>
              <div className="rec-card-media">
                <img src={item.imageUrl} alt={item.name} />
              </div>
              <div className="rec-card-body">
                <h3 style={{ fontFamily: 'var(--font-display)' }}>{item.name}</h3>
                <p>{item.description}</p>
                <div className="rec-meta">
                  <span>Length: {item.hairLength}</span>
                  <span>Fade: {item.fadeType}</span>
                  <span>Maintenance: {item.maintenance}</span>
                </div>
                <div className="rec-card-actions">
                  <Link className="btn btn-ghost" to={`/hairstyles/${item.id}`}>View Details</Link>
                  <Link className="btn btn-primary" to="/barber-instructions">View Barber Guide</Link>
                </div>
              </div>
            </article>
          ))}
          {hair.length === 0 && <p className="section-subheading">No hairstyles match these filters. Try clearing filters.</p>}
        </div>
      )}
      {tab === 'beard' && (
        <div className="rec-grid">
          {beard.map((item) => (
            <article key={item.id} className="rec-card" style={{ background: 'var(--gradient-card)', borderColor: 'var(--border)' }}>
              <div className="rec-card-media">
                <img src={item.imageUrl} alt={item.name} />
              </div>
              <div className="rec-card-body">
                <h3 style={{ fontFamily: 'var(--font-display)' }}>{item.name}</h3>
                <p>{item.description}</p>
                <div className="rec-meta">
                  <span>Length: {item.beardLength}</span>
                  <span>Maintenance: {item.maintenance}</span>
                </div>
                <div className="rec-card-actions">
                  <Link className="btn btn-ghost" to={`/beard-styles/${item.id}`}>View Details</Link>
                  <Link className="btn btn-primary" to="/barber-instructions">View Barber Guide</Link>
                </div>
              </div>
            </article>
          ))}
          {beard.length === 0 && <p className="section-subheading">No beard styles match these filters. Try clearing filters.</p>}
        </div>
      )}
    </section>
  )
}
