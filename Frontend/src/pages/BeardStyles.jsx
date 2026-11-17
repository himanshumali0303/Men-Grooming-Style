import React from "react";
import { Link } from "react-router-dom";
import AccessBadge from "../components/AccessBadge.jsx";
import { ErrorState, LoadingState } from "../components/AsyncState.jsx";
import Seo from "../components/Seo.jsx";
import useCatalogueList from "../hooks/useCatalogueList.js";
import useFaceShapes from "../hooks/useFaceShapes.js";
import {
  formatMaintenanceBadge,
  resolveMediaUrl,
} from "../utils/catalog.js";
import "../styles/content-pages.css";

function imageSrc(path) {
  return resolveMediaUrl(path);
}

function initials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function BeardStyles() {
  const { items: beardCatalog, loading, error, reload } =
    useCatalogueList("beard");
  const {
    faceShapes,
    loading: shapesLoading,
    error: shapesError,
    reload: reloadShapes,
  } = useFaceShapes();
  const shapeLabels = Object.fromEntries(
    faceShapes.map((shape) => [shape.id, shape.name]),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Men's Beard Styles by Face Shape",
    description:
      "Browse beard styles with face-shape guidance, growth notes, and barber-ready shaping details.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: beardCatalog.length,
      itemListElement: beardCatalog.slice(0, 24).map((style, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: style.name,
        url: `/beard-styles/${style.slug}`,
      })),
    },
  };

  return (
    <main className="content-page">
      <Seo
        title="Men's Beard Styles by Face Shape | StyleMyLook"
        description="Browse beard styles with face-shape guidance, growth notes, and barber-ready shaping details."
        path="/beard-styles"
        jsonLd={jsonLd}
      />

      <div className="content-container">
        <header className="content-hero">
          <span className="content-eyebrow">Beard Library</span>
          <h1 className="content-title">Shape the beard around the face.</h1>
          <p className="content-lede">
            Compare beard outlines, cheek and neckline guidance, and the details
            worth discussing with your barber before the clippers start.
          </p>
          <div className="content-actions">
            <Link className="content-btn content-btn-primary" to="/">
              Start My Consultation
            </Link>
            <Link className="content-btn content-btn-ghost" to="/hairstyles">
              Browse Hairstyles
            </Link>
          </div>
        </header>

        {shapesLoading && faceShapes.length === 0 ? (
          <LoadingState label="Loading face shapes..." />
        ) : shapesError && faceShapes.length === 0 ? (
          <ErrorState
            message={
              shapesError.message ||
              "Face shapes could not be loaded right now."
            }
            onRetry={reloadShapes}
          />
        ) : (
          <nav className="shape-pills" aria-label="Browse beards by face shape">
            {faceShapes.map((shape) => (
              <a
                className="shape-pill"
                href={`#shape-${shape.id}`}
                key={shape.id}
              >
                {shape.name}
              </a>
            ))}
          </nav>
        )}

        <section className="content-section" aria-labelledby="all-beards">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">The Collection</span>
              <h2 id="all-beards">Beard shapes with clear instructions</h2>
            </div>
            <span className="content-count">{beardCatalog.length} styles</span>
          </div>

          {loading ? (
            <LoadingState label="Loading the beard library..." />
          ) : error ? (
            <ErrorState
              message={error.message || "The beard library could not be loaded."}
              onRetry={reload}
            />
          ) : beardCatalog.length === 0 ? (
            <div className="content-empty">
              <h2>No beard styles available</h2>
              <p>The beard library is temporarily empty.</p>
            </div>
          ) : (
            <div className="catalog-grid">
              {beardCatalog.map((style) => (
                <article className="catalog-card" key={style.slug}>
                  <Link
                    className="catalog-media"
                    to={`/beard-styles/${style.slug}`}
                    aria-label={`View ${style.name} guide`}
                  >
                    {style.imageUrl ? (
                      <img
                        src={imageSrc(style.imageUrl)}
                        alt={`${style.name} beard reference`}
                        loading="lazy"
                      />
                    ) : (
                      <span className="catalog-media-fallback" aria-hidden="true">
                        {initials(style.name)}
                      </span>
                    )}
                  </Link>
                  <div className="catalog-body">
                    <span className="catalog-kicker">{style.category}</span>
                    <h3>
                      <Link to={`/beard-styles/${style.slug}`}>{style.name}</Link>
                    </h3>
                    <p>{style.description}</p>
                    <div className="catalog-meta">
                      <span>{style.beardLength || "Tailored length"}</span>
                      <span>
                        {style.maintenance
                          ? formatMaintenanceBadge(style.maintenance)
                          : "Consult your barber"}
                      </span>
                    </div>
                    <div className="shape-pill-row">
                      {style.faceShapes.slice(0, 4).map((shape) => (
                        <span className="shape-pill shape-pill-small" key={shape}>
                          {shapeLabels[shape] || shape}
                        </span>
                      ))}
                    </div>
                    <AccessBadge access={style.access} compact />
                    <Link
                      className="catalog-link"
                      to={`/beard-styles/${style.slug}`}
                    >
                      View the guide
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="content-section" aria-labelledby="beards-by-shape">
          <div className="content-section-head">
            <div>
              <span className="content-eyebrow">By Face Shape</span>
              <h2 id="beards-by-shape">Use the jaw and cheek line</h2>
            </div>
          </div>
          <div className="shape-index">
            {faceShapes.map((shape) => {
              const matches = beardCatalog
                .filter((style) => style.faceShapes.includes(shape.id))
                .slice(0, 5);

              return (
                <article
                  className="shape-index-card shape-index-card--no-media"
                  id={`shape-${shape.id}`}
                  key={shape.id}
                >
                  <div>
                    <span className="catalog-kicker">{shape.name}</span>
                    <p>{shape.description}</p>
                    {shape.recommendationSupported ? (
                      <ul className="style-link-list">
                        {matches.map((style) => (
                          <li key={style.slug}>
                            <Link
                              to={`/beard-styles/${style.slug}?faceShape=${shape.id}`}
                            >
                              {style.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="shape-index-note">
                        Recommendations coming soon.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <p className="content-note">
          Beard growth varies. Discuss density, patchiness, skin sensitivity, and
          your preferred outline with a barber before committing to a shape.
        </p>
      </div>
    </main>
  );
}
