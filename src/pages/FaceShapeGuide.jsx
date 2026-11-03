import React from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { celebrityShapes } from "../data/celebrities.js";
import { faceShapes } from "../data/faceShapes.js";
import {
  getBeardsForShape,
  getHairstylesForShape,
} from "../data/styleCatalog.js";
import "../styles/content-pages.css";

const FACE_IMAGE_NAMES = new Set([
  "DIAMOND",
  "HEART",
  "OBLONG",
  "OVAL",
  "ROUND",
  "SQUARE",
]);

export default function FaceShapeGuide() {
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
        description="Understand common face shapes and compare hairstyle and beard guidance for oval, round, square, heart, diamond, oblong, and triangle faces."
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

        <div className="shape-guide-grid">
          {faceShapes.map((shape) => {
            const hairstyles = getHairstylesForShape(shape.id).slice(0, 5);
            const beards = getBeardsForShape(shape.id).slice(0, 4);
            const celebrities =
              celebrityShapes.find((item) => item.id === shape.id)
                ?.celebrities || [];
            const imageName = shape.illustration.toUpperCase();
            const hasImage = FACE_IMAGE_NAMES.has(imageName);

            return (
              <section
                className="shape-guide-card"
                id={`shape-${shape.id}`}
                key={shape.id}
              >
                <div className="shape-guide-head">
                  {hasImage && (
                    <img
                      src={`/assest/Face%20Shape/${imageName}.png`}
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

                <div className="shape-guide-columns">
                  <div>
                    <h3>Hairstyle direction</h3>
                    <ul className="style-link-list">
                      {hairstyles.map((style) => (
                        <li key={style.slug}>
                          <Link to={`/hairstyles/${style.slug}`}>
                            {style.name}
                          </Link>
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
                      {beards.map((style) => (
                        <li key={style.slug}>
                          <Link to={`/beard-styles/${style.slug}`}>
                            {style.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link className="catalog-link" to="/beard-styles">
                      Browse all beard styles
                    </Link>
                  </div>
                </div>

                {celebrities.length > 0 && (
                  <div className="shape-guide-celebrities">
                    <span>Reference faces</span>
                    <div>
                      {celebrities.map((person) => (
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
