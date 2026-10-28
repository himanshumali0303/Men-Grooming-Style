import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import FaceShapeGrid from '../components/face-shape/FaceShapeGrid.jsx'

export default function FaceShapeGuide() {
  const [selected, setSelected] = useState(null)

  return (
    <section className="section">
      <header className="section-header">
        <span className="eyebrow">Face Shape Guide</span>
        <h1 className="section-heading">Select your face shape</h1>
        <p className="section-subheading">Choose one of seven face shapes. Manual selection is always available.</p>
      </header>
      <FaceShapeGrid selected={selected} onSelect={setSelected} />
      <div className="hero-actions">
        <Link className="btn btn-primary" to={selected ? `/recommendations?faceShape=${selected}` : '/recommendations'}>Show My Recommendations</Link>
        <Link className="btn btn-ghost" to="/recommendations">Not sure? See all styles</Link>
      </div>
    </section>
  )
}
