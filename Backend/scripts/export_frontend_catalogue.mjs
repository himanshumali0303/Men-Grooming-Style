import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { faceShapes } from "../../Frontend/src/data/faceShapes.js";
import { hairstyleRecommendations } from "../../Frontend/src/data/hairstyleRecommendations.js";
import { beardRecommendations } from "../../Frontend/src/data/beardRecommendations.js";
import {
  beardCatalog,
  hairstyleCatalog,
  slugify,
} from "../../Frontend/src/data/styleCatalog.js";
import { hairstyleImageManifest } from "../../Frontend/src/data/hairstyleImageManifest.js";
import { beardImageManifest } from "../../Frontend/src/data/beardImageManifest.js";
import { getBeardAngleImages } from "../../Frontend/src/data/beardImages.js";
import { getHairstyleAngleImages } from "../../Frontend/src/data/hairstyleImages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(backendRoot, "..");
const frontendRoot = path.join(projectRoot, "Frontend");
const publicRoot = path.join(frontendRoot, "public");

const SHAPE_ORDER = ["oval", "round", "square", "heart", "diamond", "oblong"];
const RECOMMENDATION_SHAPES = new Set(SHAPE_ORDER);

function normalizeAssetUrl(value) {
  if (!value) return null;
  let url = String(value).replace(/^\/assets\//, "/assest/");
  if (!url.startsWith("/")) url = `/${url}`;
  try {
    url = decodeURI(url);
  } catch {
    return null;
  }
  return encodeURI(url);
}

function assetExists(url) {
  if (!url) return false;
  let decoded;
  try {
    decoded = decodeURIComponent(url.split("?")[0]);
  } catch {
    return false;
  }
  const relative = decoded.replace(/^\//, "");
  return fs.existsSync(path.join(publicRoot, relative));
}

function checkedUrl(value) {
  const normalized = normalizeAssetUrl(value);
  return assetExists(normalized) ? normalized : null;
}

function normalizeData(data) {
  const next = { ...data };
  if ("imageUrl" in next) next.imageUrl = checkedUrl(next.imageUrl);
  return next;
}

function manifestKey(faceShape, name) {
  return `${faceShape}:${slugify(name)}`;
}

function mediaForHairstyle(faceShape, name) {
  const images = getHairstyleAngleImages(faceShape, name);
  return {
    front: checkedUrl(images.front),
    side: checkedUrl(images.side),
    back: checkedUrl(images.back),
  };
}

function mediaForBeard(faceShape, name) {
  const images = getBeardAngleImages(faceShape, name);
  const front = checkedUrl(images.front);
  const side = checkedUrl(images.side);
  if (front || side) return { front, side, back: null };

  const directFront = checkedUrl(
    `/assest/Beards/${shapeFolder(faceShape)}/${name}/Front.jpg`,
  );
  const directSide = checkedUrl(
    `/assest/Beards/${shapeFolder(faceShape)}/${name}/Side.jpg`,
  );
  return { front: directFront, side: directSide, back: null };
}

function shapeFolder(faceShape) {
  const folders = {
    oval: "Oval",
    square: "Square",
    oblong: "Oblong",
    heart: "Heart",
    diamond: "Diamond",
    round: "Round",
  };
  return folders[faceShape] || faceShape;
}

function selectedAdvice(value, faceShape) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value[faceShape] || "";
  return String(value);
}

function buildStyles(rows, catalog, type) {
  return catalog.map((item) => {
    const recommendations = rows.filter((row) => row.name === item.name);
    const sourceIds = recommendations.map((row) => row.id);
    return {
      slug: item.slug,
      type,
      sourceId: sourceIds[0] || null,
      sourceIds,
      data: normalizeData(item),
      recommendations: recommendations.map((row) => ({
        recommendationId: row.id,
        faceShape: row.faceShapes[0],
        sortOrder: rows
          .filter((candidate) => candidate.faceShapes.includes(row.faceShapes[0]))
          .findIndex((candidate) => candidate.id === row.id),
        whyItSuits: row.whyItSuits || "",
        faceShapeAdvice: selectedAdvice(row.faceShapeAdvice, row.faceShapes[0]),
        data: normalizeData(row),
        media:
          type === "hairstyle"
            ? mediaForHairstyle(row.faceShapes[0], row.name)
            : mediaForBeard(row.faceShapes[0], row.name),
      })),
    };
  });
}

const hairstyles = buildStyles(
  hairstyleRecommendations,
  hairstyleCatalog,
  "hairstyle",
);
const beards = buildStyles(beardRecommendations, beardCatalog, "beard");

const output = {
  source: "Frontend/src/data",
  generatedAt: new Date().toISOString(),
  faceShapes: faceShapes
    .filter((shape) => SHAPE_ORDER.includes(shape.id) || shape.id === "triangle")
    .map((shape, index) => ({
      code: shape.id,
      name: shape.name,
      description: shape.description,
      illustration: shape.illustration,
      recommendationSupported: RECOMMENDATION_SHAPES.has(shape.id),
      sortOrder: index,
    })),
  hairstyles,
  beards,
  stats: {
    hairstyleRecommendations: hairstyleRecommendations.length,
    beardRecommendations: beardRecommendations.length,
    uniqueHairstyles: hairstyles.length,
    uniqueBeards: beards.length,
    hairstyleManifestKeys: Object.keys(hairstyleImageManifest).length,
    beardManifestKeys: Object.keys(beardImageManifest).length,
    beardFrontFallbackKeys: beards.reduce(
      (count, style) =>
        count +
        (style.recommendations.some((recommendation) => recommendation.media.front)
          ? 1
          : 0),
      0,
    ),
  },
};

const outputPath = path.join(
  backendRoot,
  "catalogue",
  "data",
  "frontend_catalogue.json",
);
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

console.log(
  `Exported ${output.stats.uniqueHairstyles} hairstyles, ${output.stats.uniqueBeards} beards, ` +
    `${output.stats.hairstyleRecommendations + output.stats.beardRecommendations} recommendations to ${outputPath}`,
);
