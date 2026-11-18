import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Camera,
  Check,
  ScanFace,
  Scissors,
  Upload,
} from "lucide-react";
import useSiteAssets from "../hooks/useSiteAssets.js";

const benefits = [
  { icon: ScanFace, label: "Matched to your face shape" },
  { icon: Scissors, label: "Barber-ready detail" },
  { icon: Bookmark, label: "Save and print your guide" },
];

export default function ConsultationHero({
  faceShapes,
  activeShape,
  onSelectShape,
  onUploadPhoto,
  onOpenCamera,
}) {
  const activeShapeName =
    faceShapes.find((shape) => shape.id === activeShape)?.name || "Oval";
  const { assets } = useSiteAssets();
  const heroImage =
    assets["home.hero"]?.imageUrl || assets["hairstyle.texture.straight"]?.imageUrl;

  return (
    <section
      className="consultation-hero"
      aria-labelledby="consultation-hero-title"
    >
      {heroImage && (
        <div className="consultation-hero-media" aria-hidden="true">
          <img
            src={heroImage}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      )}
      <div className="consultation-hero-overlay" aria-hidden="true" />

      <div className="consultation-hero-inner">
        <div className="consultation-hero-copy">
          <span className="consultation-hero-kicker">
            <span className="consultation-hero-kicker-line" aria-hidden="true" />
            Personal Grooming Consultation
          </span>

          <h1 id="consultation-hero-title" className="consultation-hero-title">
            Find the Grooming Style
            <span className="consultation-hero-title-accent">That Fits You</span>
          </h1>

          <p className="consultation-hero-text">
            A refined consultation shaped around your face, your hair, and the
            finish you want. Get matched styles, barber-ready detail, and a guide
            you can keep.
          </p>

          <div className="consultation-hero-actions">
            <a
              className="consultation-hero-cta consultation-hero-cta--primary"
              href="#face-shape-selection"
            >
              Start My Consultation
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link
              className="consultation-hero-cta consultation-hero-cta--secondary"
              to="/celebrities"
            >
              Compare My Face with Celebs
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ul className="consultation-hero-benefits">
            {benefits.map(({ icon: Icon, label }) => (
              <li key={label}>
                <span className="consultation-hero-benefit-icon">
                  <Icon size={13} aria-hidden="true" />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* <div className="consultation-hero-preview-wrap">
          <aside
            className="consultation-hero-preview"
            aria-label="Consultation preview"
          >
            <div className="consultation-hero-preview-head">
              <div>
                <span className="consultation-hero-preview-kicker">
                  Consultation preview
                </span>
                <strong>Your starting point</strong>
              </div>
              <span className="consultation-hero-preview-status">
                <span aria-hidden="true" />
                Live
              </span>
            </div>

            <div className="consultation-hero-preview-label">
              <span>Face shape</span>
              <span>{activeShapeName}</span>
            </div>

            <div className="consultation-hero-shapes">
              {faceShapes.map((shape) => {
                const active = activeShape === shape.id;

                return (
                  <button
                    key={shape.id}
                    type="button"
                    className={`consultation-hero-shape ${
                      active ? "is-active" : ""
                    }`}
                    onClick={() => onSelectShape(shape.id)}
                    aria-pressed={active}
                    aria-label={`Select ${shape.name} face shape`}
                    disabled={shape.disabled}
                  >
                    {shape.image && (
                      <img
                        src={shape.image}
                        alt=""
                        aria-hidden="true"
                      />
                    )}
                    <span>{shape.name}</span>
                    {active && (
                      <Check
                        className="consultation-hero-shape-check"
                        size={9}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="consultation-hero-preview-divider" />

            <div className="consultation-hero-preview-photo">
              <div className="consultation-hero-preview-label">
                <span>Photo or camera</span>
                <span>Optional</span>
              </div>
              <div className="consultation-hero-photo-actions">
                <button type="button" onClick={onUploadPhoto}>
                  <Upload size={14} aria-hidden="true" />
                  Upload Photo
                </button>
                <button type="button" onClick={onOpenCamera}>
                  <Camera size={14} aria-hidden="true" />
                  Open Camera
                </button>
              </div>
            </div>
          </aside>
        </div> */}
      </div>
    </section>
  );
}
