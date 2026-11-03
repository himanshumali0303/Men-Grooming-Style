import React from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { faceShapes } from "../data/faceShapes.js";
import { hairstyleCatalog } from "../data/styleCatalog.js";
import "../styles/content-pages.css";

const shapeLabels = Object.fromEntries(
  faceShapes.map((shape) => [shape.id, shape.name]),
);
const FACE_IMAGE_NAMES = new Set([
  "DIAMOND",
  "HEART",
  "OBLONG",
  "OVAL",
  "ROUND",
  "SQUARE",
]);

function imageSrc(path) {
  return path ? path.replace("/assets/", "/assest/") : "";
}

export default function Hairstyles() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Men's Hairstyles by Face Shape",
    description:
      "Browse men's hairstyles, face-shape guidance, and barber-ready cut details.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: hairstyleCatalog.length,
      itemListElement: hairstyleCatalog.slice(0, 24).map((style, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: style.name,
        url: `/hairstyles/${style.slug}`,
      })),
    },
  };

  return (
    <main className="content-page">
      <Seo
        title="Men's Hairstyles by Face Shape | StyleMyLook"
        description="Browse men's hairstyles with face-shape guidance, maintenance notes, and barber-ready cut details."
        path="/hairstyles"
        jsonLd={jsonLd}
      />

      <div className="content-container">
        <header className="content-hero">
          <span className="content-eyebrow">Hairstyle Library</span>
          <h1 className="content-title">Find a cut that works with your face.</h1>
          <p className="content-lede">
            Browse hairstyles by shape, compare the details that matter at the
            chair, and open a full guide before your next appointment.
          </p>
          <div className="content-actions">
            <Link className="content-btn content-btn-primary" to="/">
              Start My Consultation
            </Link>
            <Link className="content-btn content-btn-ghost" to="/beard-styles">
              Browse Beard Styles
            </Link>
          </div>
        </header>

        <nav className="shape-pills" aria-label="Browse hairstyles by face shape">
          {faceShapes.map((shape) => (
            <a className="shape-pill" href={`#shape-${shape.id}`} key={shape.id}>
              {shape.name}
            </a>
          ))}
        </nav>

        <section className="content-section" aria-labelledby="all-hairstyles">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">The Collection</span>
              <h2 id="all-hairstyles">Hairstyles with barber-ready detail</h2>
            </div>
            <span className="content-count">{hairstyleCatalog.length} styles</span>
          </div>

          <div className="catalog-grid">
            {hairstyleCatalog.map((style) => (
              <article className="catalog-card" key={style.slug}>
                <Link
                  className="catalog-media"
                  to={`/hairstyles/${style.slug}`}
                  aria-label={`View ${style.name} guide`}
                >
                  <img
                    src={imageSrc(style.imageUrl)}
                    alt={`${style.name} hairstyle reference`}
                    loading="lazy"
                  />
                </Link>
                <div className="catalog-body">
                  <span className="catalog-kicker">{style.category}</span>
                  <h3>
                    <Link to={`/hairstyles/${style.slug}`}>{style.name}</Link>
                  </h3>
                  <p>{style.description}</p>
                  <div className="catalog-meta">
                    <span>{style.hairLength || "Tailored length"}</span>
                    <span>{style.maintenance || "Consult your barber"}</span>
                  </div>
                  <div className="shape-pill-row">
                    {style.faceShapes.slice(0, 4).map((shape) => (
                      <span className="shape-pill shape-pill-small" key={shape}>
                        {shapeLabels[shape] || shape}
                      </span>
                    ))}
                  </div>
                  <Link
                    className="catalog-link"
                    to={`/hairstyles/${style.slug}`}
                  >
                    View the guide
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" aria-labelledby="by-face-shape">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">By Face Shape</span>
              <h2 id="by-face-shape">Start with your proportions</h2>
            </div>
          </div>
          <div className="shape-index">
            {faceShapes.map((shape) => {
              const matches = hairstyleCatalog
                .filter((style) => style.faceShapes.includes(shape.id))
                .slice(0, 5);

              return (
                <article
                  className={`shape-index-card${
                    FACE_IMAGE_NAMES.has(shape.illustration.toUpperCase())
                      ? ""
                      : " shape-index-card--no-media"
                  }`}
                  id={`shape-${shape.id}`}
                  key={shape.id}
                >
                  {FACE_IMAGE_NAMES.has(shape.illustration.toUpperCase()) && (
                    <img
                      src={`/assest/Face%20Shape/${shape.illustration.toUpperCase()}.png`}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                    />
                  )}
                  <div>
                    <span className="catalog-kicker">{shape.name}</span>
                    <p>{shape.description}</p>
                    <ul className="style-link-list">
                      {matches.map((style) => (
                        <li key={style.slug}>
                          <Link to={`/hairstyles/${style.slug}`}>
                            {style.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <p className="content-note">
          General styling guidance only. Your barber should adapt the final cut
          to your hair texture, density, hairline, and personal preference.
        </p>
      </div>
    </main>
  );
}
