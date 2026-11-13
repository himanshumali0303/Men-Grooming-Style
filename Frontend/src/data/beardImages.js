import { beardImageManifest } from "./beardImageManifest.js";
import { slugify } from "./styleCatalog.js";

const SHAPE_FOLDERS = {
  oval: "Oval",
  square: "Square",
  oblong: "Oblong",
  heart: "Heart",
  diamond: "Diamond",
  round: "Round",
};

function manifestKey(faceShape, styleName) {
  return `${String(faceShape || "").trim().toLowerCase()}:${slugify(styleName)}`;
}

function directViewUrl(faceShape, styleName, fileName) {
  const shapeId = String(faceShape || "").trim().toLowerCase();
  const shapeFolder = SHAPE_FOLDERS[shapeId];
  if (!shapeFolder || !styleName) return null;
  return `/assest/Beards/${shapeFolder}/${encodeURIComponent(styleName)}/${fileName}`;
}

export function getBeardAngleImages(faceShape, styleOrName) {
  const styleName =
    typeof styleOrName === "string" ? styleOrName : styleOrName?.name || "";
  if (!faceShape || !styleName) return { front: null, side: null };

  const known = beardImageManifest[manifestKey(faceShape, styleName)];
  if (known) return known;

  return {
    front: directViewUrl(faceShape, styleName, "Front.jpg"),
    side: directViewUrl(faceShape, styleName, "Side.jpg"),
  };
}

export function getBeardFrontImage(faceShape, styleOrName) {
  const styleName =
    typeof styleOrName === "string" ? styleOrName : styleOrName?.name || "";
  if (!faceShape || !styleName) return "";
  const known = beardImageManifest[manifestKey(faceShape, styleName)];
  return known?.front || known?.side || "";
}
