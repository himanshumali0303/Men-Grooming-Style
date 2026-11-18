import React from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'
import '../styles/content-pages.css'

const principles = [
  {
    title: 'Designed for a real consultation',
    body: 'StyleMyLook turns a face-shape selection into a practical brief you can review before your appointment and show to your barber. The goal is a clearer conversation, not a replacement for professional judgement.',
  },
  {
    title: 'Transparent, rule-based guidance',
    body: 'Recommendations are matched to face shape from the catalogue published on this site. They describe common styling directions and barber-ready detail; they are not medical assessments or guaranteed outcomes.',
  },
  {
    title: 'Local-first photo processing',
    body: 'Where your browser supports the face-landmark model, photo analysis runs on your device. If that model cannot start, the photo is sent to our own detection service, used only for the estimate, and is not saved as a profile photo.',
  },
  {
    title: 'Premium guides, verified securely',
    body: 'Free guides remain available without an account. Premium guides are unlocked one card at a time, so a purchase covers the selected face-shape recommendation and includes its protected reference views and printable barber instructions. Access is confirmed on our server after Razorpay verification.',
  },
]

export default function About() {
  return (
    <main className="content-page">
      <Seo
        title="About StyleMyLook"
        description="Learn how StyleMyLook builds men's hairstyle and beard guidance around face shape, local-first photo analysis, barber-ready detail, and securely verified premium access."
        path="/about"
      />
      <div className="content-container">
        <header className="content-hero">
          <span className="content-eyebrow">About StyleMyLook</span>
          <h1 className="content-title">Grooming guidance built around proportion.</h1>
          <p className="content-lede">
            StyleMyLook is a browser-based men&rsquo;s grooming consultation
            tool. It helps you compare hairstyles and beard styles against your
            face shape, understand why a direction may work, and leave with a
            guide you can discuss at the chair.
          </p>
          <div className="content-actions">
            <Link className="content-btn content-btn-primary" to="/">
              Start a consultation
            </Link>
            <Link className="content-btn content-btn-ghost" to="/face-shapes">
              Explore face shapes
            </Link>
          </div>
        </header>

        <section className="content-section" aria-labelledby="about-principles-title">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">How we approach it</span>
              <h2 id="about-principles-title">Useful detail, without overclaiming.</h2>
            </div>
          </div>
          <div className="about-grid">
            {principles.map((item) => (
              <article className="about-card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" aria-labelledby="about-steps-title">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">The workflow</span>
              <h2 id="about-steps-title">From face shape to a barber-ready plan.</h2>
            </div>
          </div>
          <ol className="about-steps">
            <li>
              <strong>Choose or estimate a face shape.</strong>
              <span>Select a shape manually or use a clear, front-facing photo for an estimate.</span>
            </li>
            <li>
              <strong>Compare matched styles.</strong>
              <span>Browse hairstyles and beard styles, then review the guidance for the shape you selected.</span>
            </li>
            <li>
              <strong>Save or print the guide.</strong>
              <span>Keep the guide in My Guides, download it, or bring the barber instructions to your appointment.</span>
            </li>
          </ol>
        </section>

        <section className="content-section" aria-labelledby="about-limits-title">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">Scope</span>
              <h2 id="about-limits-title">What StyleMyLook does not do.</h2>
            </div>
          </div>
          <div className="about-note">
            <p>
              Face-shape estimates are approximate. Hairline, density, growth
              pattern, skin, and personal preference can change what works best.
              StyleMyLook does not diagnose conditions, promise a result, or
              replace a barber&rsquo;s assessment in person.
            </p>
          </div>
        </section>

        <div className="about-links">
          <Link to="/contact">Contact</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>
      </div>
    </main>
  )
}
