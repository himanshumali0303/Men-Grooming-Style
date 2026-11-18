import React from "react";
import { Link } from "react-router-dom";
import AccessBadge from "../components/AccessBadge.jsx";
import { ErrorState, LoadingState } from "../components/AsyncState.jsx";
import Seo from "../components/Seo.jsx";
import useCelebrities from "../hooks/useCelebrities.js";
import useCatalogueList from "../hooks/useCatalogueList.js";
import useFaceShapes from "../hooks/useFaceShapes.js";
import "../styles/content-pages.css";

export default function FaceShapeGuide() {
  const hairstyles = useCatalogueList("hairstyle");
  const beards = useCatalogueList("beard");
  const celebrities = useCelebrities();
  const {
    faceShapes,
    loading: shapesLoading,
    error: shapesError,
    reload: reloadShapes,
  } = useFaceShapes();
  const loading =
    hairstyles.loading || beards.loading || (shapesLoading && faceShapes.length === 0);
  const error =
    hairstyles.error || beards.error || (shapesError && faceShapes.length === 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Men's Face Shape Grooming Guide",
    description:
      "Understand common face shapes and compare hairstyle and beard guidance for each.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: faceShapes.length,
      itemListElement: faceShapes.map((shape, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: shape.name,
        url: `/face-shapes#shape-${shape.id}`,
      })),
    },
  };

  return (
    <main className="content-page">
      <Seo
        title="Men's Face Shape Grooming Guide | StyleMyLook"
        description="Understand common face shapes and compare hairstyle and beard guidance for oval, round, square, heart and triangle, diamond, and oblong faces."
        path="/face-shapes"
        jsonLd={jsonLd}
      />

      <div className="content-container">
        <header className="content-hero">
          <span className="content-eyebrow">Face Shape Guide</span>
          <h1 className="content-title">Proportion is the starting point.</h1>
          <p className="content-lede">
            Face shape is one useful input, not a rule. Use these guides to
            compare balance, hairline, growth pattern, and the finish you
            actually want.
          </p>
          <div className="content-actions">
            <Link className="content-btn content-btn-primary" to="/">
              Detect My Face Shape
            </Link>
            <Link className="content-btn content-btn-ghost" to="/celebrities">
              See Celebrity Examples
            </Link>
          </div>
        </header>

        {loading && (
          <LoadingState label="Loading grooming recommendations..." />
        )}
        {error && !loading && (
          <ErrorState
            message={
              error.message ||
              "Face-shape recommendations could not be loaded."
            }
            onRetry={() => {
              hairstyles.reload();
              beards.reload();
              reloadShapes();
            }}
          />
        )}
        <div className="shape-guide-grid">
          {faceShapes.map((shape) => {
            const hairstyleMatches = hairstyles.items
              .filter((style) => style.faceShapes.includes(shape.id))
              .slice(0, 5);
            const beardMatches = beards.items
              .filter((style) => style.faceShapes.includes(shape.id))
              .slice(0, 4);
            const shapeCelebrities =
              celebrities.shapes.find((item) => item.id === shape.id)
                ?.celebrities || [];
            return (
              <section
                className="shape-guide-card"
                id={`shape-${shape.id}`}
                key={shape.id}
              >
                <div className="shape-guide-head">
                  {shape.image && (
                    <img
                      src={shape.image}
                      alt={`${shape.name} face shape illustration`}
                      loading="lazy"
                    />
                  )}
                  <div>
                    <span className="content-eyebrow">Face shape</span>
                    <h2>{shape.name}</h2>
                    <p>{shape.description}</p>
                  </div>
                </div>

                {shape.recommendationSupported ? (
                  <div className="shape-guide-columns">
                    <div>
                      <h3>Hairstyle direction</h3>
                      <ul className="style-link-list">
                        {hairstyleMatches.map((style) => (
                          <li key={style.slug}>
                            <Link
                              to={`/hairstyles/${style.slug}?faceShape=${shape.id}`}
                            >
                              {style.name}
                            </Link>
                            <AccessBadge access={style.access} compact />
                          </li>
                        ))}
                      </ul>
                      <Link className="catalog-link" to="/hairstyles">
                        Browse all hairstyles
                      </Link>
                    </div>
                    <div>
                      <h3>Beard direction</h3>
                      <ul className="style-link-list">
                        {beardMatches.map((style) => (
                          <li key={style.slug}>
                            <Link
                              to={`/beard-styles/${style.slug}?faceShape=${shape.id}`}
                            >
                              {style.name}
                            </Link>
                            <AccessBadge access={style.access} compact />
                          </li>
                        ))}
                      </ul>
                      <Link className="catalog-link" to="/beard-styles">
                        Browse all beard styles
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="shape-index-note">
                    Recommendations for this face shape are coming soon.
                  </p>
                )}

                {shapeCelebrities.length > 0 && (
                  <div className="shape-guide-celebrities">
                    <span>Reference faces</span>
                    <div>
                      {shapeCelebrities.map((person) => (
                        <span key={person.name}>{person.name}</span>
                      ))}
                    </div>
                    <Link to="/celebrities">View the celebrity gallery</Link>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <p className="content-note">
          Face-shape estimates are approximate. A barber can account for
          hairline, density, growth pattern, and styling preference in person.
        </p>
      </div>
    </main>
  );
}
