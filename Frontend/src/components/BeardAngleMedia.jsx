import React, { useEffect, useState } from "react";
import { Scissors } from "lucide-react";
import { getBeardAngleImages } from "../data/beardImages.js";
import { resolveMediaUrl } from "../utils/catalog.js";
import "../styles/beard-angle-media.css";

function AngleFrame({ label, fileName, src, name, variant }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src]);

  return (
    <div className={`beard-angle-frame beard-angle-frame--${variant}`}>
      <div
        className="beard-angle-placeholder"
        role="img"
        aria-label={`${name} ${label.toLowerCase()} view not added yet`}
      >
        <Scissors size={variant === "card" ? 16 : 24} aria-hidden="true" />
        <strong>{label.toUpperCase()}</strong>
        {variant !== "card" && <span>Add {fileName}</span>}
      </div>
      {src && !failed && (
        <img
          className={loaded ? "is-loaded" : ""}
          src={src}
          alt={`${name} ${label.toLowerCase()} view`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {loaded && !failed && (
        <span className="beard-angle-label">{label}</span>
      )}
    </div>
  );
}

export default function BeardAngleMedia({
  faceShape,
  name,
  variant = "card",
  media = null,
}) {
  const manifest = getBeardAngleImages(faceShape, name);
  const images = {
    front: resolveMediaUrl(media?.front) || manifest.front,
    side: resolveMediaUrl(media?.side) || manifest.side,
  };

  return (
    <div className={`beard-angle-media beard-angle-media--${variant}`}>
      <AngleFrame
        label="Front"
        fileName="Front.jpg"
        src={images.front}
        name={name}
        variant={variant}
      />
      <AngleFrame
        label="Side"
        fileName="Side.jpg"
        src={images.side}
        name={name}
        variant={variant}
      />
    </div>
  );
}
