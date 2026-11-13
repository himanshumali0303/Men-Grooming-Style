import React, { useEffect, useState } from "react";
import { Scissors } from "lucide-react";
import { getHairstyleAngleImages } from "../data/hairstyleImages.js";
import { resolveMediaUrl } from "../utils/catalog.js";
import "../styles/hairstyle-angle-media.css";

const VIEWS = {
  card: [{ key: "front", label: "Front", placeholder: "Front view" }],
  guide: [
    { key: "front", label: "FRONT", placeholder: "Front view" },
    { key: "side", label: "SIDE", placeholder: "Side view" },
    { key: "back", label: "BACK", placeholder: "Back view" },
  ],
};

function AngleFrame({ view, src, name, variant }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src]);

  return (
    <div className={`hairstyle-angle-frame hairstyle-angle-frame--${variant}`}>
      <div
        className="hairstyle-angle-placeholder"
        role="img"
        aria-label={`${name} ${view.placeholder.toLowerCase()} not available`}
      >
        <Scissors size={variant === "card" ? 16 : 22} aria-hidden="true" />
        <strong>{view.label}</strong>
        <span>{view.placeholder}</span>
      </div>
      {src && !failed && (
        <img
          className={loaded ? "is-loaded" : ""}
          src={src}
          alt={`${name} ${view.placeholder.toLowerCase()}`}
          loading={variant === "card" ? "lazy" : "eager"}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {/* {variant !== "card" && loaded && !failed && (
        <span className="hairstyle-angle-label">{view.label}</span>
      )} */}
    </div>
  );
}

export default function HairstyleAngleMedia({
  faceShape,
  name,
  variant = "card",
  media = null,
}) {
  const manifest = getHairstyleAngleImages(faceShape, name);
  const images = {
    front: resolveMediaUrl(media?.front) || manifest.front,
    side: resolveMediaUrl(media?.side) || manifest.side,
    back: resolveMediaUrl(media?.back) || manifest.back,
  };
  const views = VIEWS[variant] || VIEWS.card;

  return (
    <div className={`hairstyle-angle-media hairstyle-angle-media--${variant}`}>
      {views.map((view) => (
        <AngleFrame
          key={view.key}
          view={view}
          src={images[view.key]}
          name={name}
          variant={variant}
        />
      ))}
    </div>
  );
}
