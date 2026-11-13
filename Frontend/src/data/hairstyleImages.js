import { hairstyleImageManifest } from "./hairstyleImageManifest.js";
import { slugify } from "./styleCatalog.js";

function manifestKey(faceShape, styleName) {
  return `${String(faceShape || "").trim().toLowerCase()}:${slugify(styleName)}`;
}

export function getHairstyleAngleImages(faceShape, styleOrName) {
  const styleName =
    typeof styleOrName === "string" ? styleOrName : styleOrName?.name || "";
  if (!faceShape || !styleName) {
    return { front: null, side: null, back: null };
  }

  return (
    hairstyleImageManifest[manifestKey(faceShape, styleName)] || {
      front: null,
      side: null,
      back: null,
    }
  );
}

export function getHairstyleFrontImage(faceShape, styleOrName) {
  const images = getHairstyleAngleImages(faceShape, styleOrName);
  return images.front || images.side || images.back || "";
}
