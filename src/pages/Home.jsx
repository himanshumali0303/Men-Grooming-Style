import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <>
      <section className="hero" style={{ background: 'var(--gradient-hero)', borderRadius: 'var(--radius-lg)', padding: 'clamp(2.8rem, 9vw, 6.5rem) clamp(1.5rem, 6vw, 4.5rem)' }}>
        <div className="hero-content">
          <span className="eyebrow" style={{ fontFamily: 'var(--font-label)' }}>FORME — MEN'S GROOMING STUDIO</span>
          <h1 className="hero-heading">Your Face Shape. Your Texture. Your Signature Style.</h1>
          <p className="hero-text">
            A refined editorial experience for discovering tailored hairstyles and beard styles. Select your face shape, use photo analysis if you prefer, and get clean, barber-ready instructions you can save and print.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/recommendations">Discover My Style</Link>
            <a className="btn btn-ghost" href="#find-my-style">Find My Face Shape</a>
          </div>
        </div>
        <div className="hero-media">
          <img src="/assest/Hairstyles/STRAIGHT.png" alt="Premium men's grooming portrait" />
        </div>
      </section>
    </>
  )
}
