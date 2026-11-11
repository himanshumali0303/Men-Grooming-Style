import React from "react";
import { Link, useParams } from "react-router-dom";
import BarberGuideCard from "../components/BarberGuideCard.jsx";
import BeardAngleMedia from "../components/BeardAngleMedia.jsx";
import BeardGuideCard from "../components/BeardGuideCard.jsx";
import Seo from "../components/Seo.jsx";
import { faceShapes } from "../data/faceShapes.js";
import { getBeardFrontImage } from "../data/beardImages.js";
import {
  getBeardBySlug,
  getBeardsForShape,
  getHairstyleBySlug,
  getHairstylesForShape,
} from "../data/styleCatalog.js";
import "../styles/content-pages.css";

const shapeLabels = Object.fromEntries(
  faceShapes.map((shape) => [shape.id, shape.name]),
);

function imageSrc(path) {
  return path ? path.replace("/assets/", "/assest/") : "";
}

function initials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function StyleGuideDetail({ type }) {
  const { slug } = useParams();
  const isBeard = type === "beard";
  const style = isBeard ? getBeardBySlug(slug) : getHairstyleBySlug(slug);
  const basePath = isBeard ? "/beard-styles" : "/hairstyles";
  const typeLabel = isBeard ? "Beard Style" : "Hairstyle";

  if (!style) {
    return (
      <main className="content-page">
        <Seo
          title="Style guide not found | StyleMyLook"
          description="This grooming guide is not available."
          path={`${basePath}/${slug || ""}`}
          noindex
        />
        <div className="content-container content-empty">
          <span className="content-eyebrow">{typeLabel}</span>
          <h1 className="content-title">We couldn't find that guide.</h1>
          <p className="content-lede">
            The style name may have changed. Browse the full library to find a
            current guide.
          </p>
          <Link className="content-btn content-btn-primary" to={basePath}>
            Browse {isBeard ? "beard styles" : "hairstyles"}
          </Link>
        </div>
      </main>
    );
  }

  const faceShape = style.faceShapes[0] || "oval";
  const related = (
    isBeard
      ? getBeardsForShape(faceShape)
      : getHairstylesForShape(faceShape)
  )
    .filter((item) => item.slug !== style.slug)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${style.name} — ${typeLabel} Guide`,
    description: style.description,
    author: { "@type": "Organization", name: "StyleMyLook" },
    publisher: { "@type": "Organization", name: "StyleMyLook" },
    about: style.faceShapes.map((shape) => shapeLabels[shape] || shape),
  };

  return (
    <main className="content-page">
      <Seo
        title={`${style.name} — ${typeLabel} Guide | StyleMyLook`}
        description={style.description}
        path={`${basePath}/${style.slug}`}
        image={
          isBeard
            ? getBeardFrontImage(faceShape, style) || imageSrc(style.imageUrl)
            : imageSrc(style.imageUrl)
        }
        type="article"
        jsonLd={jsonLd}
      />

      <div className="content-container">
        <nav className="content-breadcrumb" aria-label="Breadcrumb">
          <Link to={basePath}>Browse {isBeard ? "beard styles" : "hairstyles"}</Link>
          <span aria-hidden="true">/</span>
          <span>{style.name}</span>
        </nav>

        <header className="content-detail">
          <div
            className={`content-detail-media${
              isBeard ? " content-detail-media--angles" : ""
            }`}
          >
            {isBeard ? (
              <BeardAngleMedia
                faceShape={faceShape}
                name={style.name}
                variant="detail"
              />
            ) : style.imageUrl ? (
              <img
                src={imageSrc(style.imageUrl)}
                alt={`${style.name} ${typeLabel.toLowerCase()} reference`}
              />
            ) : (
              <div className="content-detail-fallback" aria-hidden="true">
                {initials(style.name)}
              </div>
            )}
          </div>
          <div className="content-detail-body">
            <span className="content-eyebrow">{style.category}</span>
            <h1 className="content-title">{style.name}</h1>
            <p className="content-lede">{style.description}</p>
            <div className="catalog-meta">
              <span>{style.maintenance || "Consult your barber"}</span>
              {!isBeard && <span>{style.hairLength || "Tailored length"}</span>}
              {isBeard && <span>{style.beardLength || "Tailored length"}</span>}
            </div>
            <div className="shape-pill-row">
              {style.faceShapes.map((shape) => (
                <Link
                  className="shape-pill shape-pill-small"
                  to={`/face-shapes#shape-${shape}`}
                  key={shape}
                >
                  {shapeLabels[shape] || shape}
                </Link>
              ))}
            </div>
          </div>
        </header>

        <section className="content-section content-guide-section">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">The full guide</span>
              <h2>What to show your barber</h2>
            </div>
          </div>
          {isBeard ? (
            <BeardGuideCard
              beard={style}
              faceShape={faceShape}
              showSave={false}
            />
          ) : (
            <BarberGuideCard
              hairstyle={style}
              faceShape={faceShape}
              showSave={false}
            />
          )}
        </section>

        {related.length > 0 && (
          <section className="content-section" aria-labelledby="related-styles">
            <div className="content-section-head">
              <div>
                <span className="content-eyebrow">Keep comparing</span>
                <h2 id="related-styles">
                  More for a {shapeLabels[faceShape] || faceShape} face
                </h2>
              </div>
              <Link className="catalog-link" to={`/face-shapes#shape-${faceShape}`}>
                View shape guide
              </Link>
            </div>
            <div className="related-grid">
              {related.map((item) => (
                <Link
                  className="related-card"
                  to={`${basePath}/${item.slug}`}
                  key={item.slug}
                >
                  {item.imageUrl ? (
                    <img
                      src={imageSrc(item.imageUrl)}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                    />
                  ) : (
                    <span className="related-card-fallback" aria-hidden="true">
                      {initials(item.name)}
                    </span>
                  )}
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="content-note">
          General styling guidance only. Your barber should adapt the final
          result to your hair or beard growth, density, skin, and preferences.
        </p>
      </div>
    </main>
  );
}
