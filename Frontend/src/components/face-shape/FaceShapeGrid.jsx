import React, { useState } from 'react'
import { faceShapes } from '../../data/faceShapes.js'

function FaceShapeIllustration({ shape }) {
  if (shape === 'round') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><ellipse cx="32" cy="40" rx="22" ry="26" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  if (shape === 'square') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><rect x="10" y="14" width="44" height="52" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  if (shape === 'oblong') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><rect x="14" y="10" width="36" height="60" rx="10" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  if (shape === 'heart') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><path d="M32 68 C18 54, 10 40, 16 28 C22 18, 32 22, 32 30 C32 22, 42 18, 48 28 C54 40, 46 54, 32 68 Z" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  if (shape === 'diamond') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><polygon points="32,10 48,40 32,70 16,40" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  if (shape === 'triangle') {
    return <svg viewBox="0 0 64 80" aria-hidden="true"><polygon points="32,12 52,68 12,68" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  }
  return <svg viewBox="0 0 64 80" aria-hidden="true"><ellipse cx="32" cy="40" rx="20" ry="26" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
}

export default function FaceShapeGrid({ selected, onSelect }) {
  const [active, setActive] = useState(selected || null)

  const handleSelect = (id) => {
    setActive(id)
    if (onSelect) onSelect(id)
  }

  return (
    <div className="face-grid">
      {faceShapes.map((shape) => {
        const isActive = active === shape.id
        return (
          <button
            key={shape.id}
            type="button"
            className={isActive ? 'face-card face-card-active' : 'face-card'}
            onClick={() => handleSelect(shape.id)}
            aria-pressed={isActive}
          >
            <div className="face-card-illustration">
              <FaceShapeIllustration shape={shape.illustration} />
            </div>
            <div className="face-card-body">
              <h3>{shape.name}</h3>
              <p>{shape.description}</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
