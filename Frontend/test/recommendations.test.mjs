import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  hairstyleNamesByShape,
  hairstyleRecommendations,
} from "../src/data/hairstyleRecommendations.js";
import { beardRecommendations } from "../src/data/beardRecommendations.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const SHAPES = ["oval", "round", "square", "heart", "diamond", "oblong"];

const HAIRSTYLES_BY_SHAPE = {
  oval: [
    "Classic Taper",
    "Textured Quiff",
    "Side Part",
    "Pompadour",
    "Crew Cut",
    "Slick Back",
    "Medium Length Layers",
    "French Crop",
  ],
  round: [
    "Textured Quiff",
    "High Fade with Volume",
    "Pompadour",
    "Faux Hawk",
    "Side Part with Height",
    "Textured Brush Up",
    "Angular Fringe",
    "Undercut with Volume",
  ],
  square: [
    "Buzz Cut",
    "Crew Cut",
    "Textured Crop",
    "Classic Side Part",
    "Textured Brush Up",
    "Ivy League",
    "Medium Length Wavy Layers",
    "Short Pompadour",
  ],
  heart: [
    "Textured Fringe",
    "Side Swept Hair",
    "Medium Length Layers",
    "Classic Side Part",
    "Low Taper with Texture",
    "Curtain Hairstyle",
    "Natural Wavy Hair",
    "Layered Quiff",
  ],
  diamond: [
    "Textured Fringe",
    "Side Swept Hairstyle",
    "Medium Length Wavy Layers",
    "Classic Taper",
    "Messy Fringe",
    "Textured Crop",
    "Layered Medium Hair",
    "Natural Side Part",
  ],
  oblong: [
    "French Crop",
    "Textured Fringe",
    "Side Swept Fringe",
    "Crew Cut",
    "Classic Side Part",
    "Medium Length Layers",
    "Natural Wavy Hairstyle",
    "Short Textured Hair",
  ],
};

const BEARDS_BY_SHAPE = {
  oval: [
    "Short Boxed Beard",
    "Corporate Beard",
    "Heavy Stubble",
    "Full Beard",
    "Ducktail Beard",
    "Van Dyke Beard",
    "Anchor Beard",
    "Light Stubble",
  ],
  round: [
    "Ducktail Beard",
    "Extended Goatee",
    "Angular Short Boxed Beard",
    "Anchor Beard",
    "Tapered Full Beard",
    "Van Dyke Beard",
    "Goatee with Extended Chin",
    "Short Beard with Tapered Sides",
  ],
  square: [
    "Short Boxed Beard",
    "Heavy Stubble",
    "Corporate Beard",
    "Rounded Full Beard",
    "Circle Beard",
    "Natural Medium Beard",
    "Light Stubble",
    "Short Tapered Beard",
  ],
  heart: [
    "Medium Full Beard",
    "Short Boxed Beard",
    "Corporate Beard",
    "Rounded Full Beard",
    "Heavy Stubble",
    "Garibaldi Beard",
    "Natural Short Full Beard",
    "Short Beard with Natural Moustache",
  ],
  diamond: [
    "Short Boxed Beard",
    "Rounded Full Beard",
    "Corporate Beard",
    "Heavy Stubble",
    "Natural Medium Beard",
    "Circle Beard",
    "Short Full Beard with Rounded Chin",
    "Short Beard with Soft Taper",
  ],
  oblong: [
    "Short Boxed Beard",
    "Full Rounded Beard",
    "Heavy Stubble",
    "Corporate Beard",
    "Mutton Chops",
    "Short Beard with Full Cheeks",
    "Rounded Short Full Beard",
    "Natural Full Beard",
  ],
};

const HAIR_INSTRUCTIONS = [
  "sides",
  "fade",
  "top",
  "texture",
  "front",
  "back",
  "blending",
  "hairline",
  "neckline",
  "finalStyling",
];

const BEARD_INSTRUCTIONS = [
  "overallLength",
  "cheekLine",
  "neckline",
  "sideburns",
  "jawline",
  "chin",
  "moustache",
  "fade",
  "blending",
  "finalDetailing",
];

function namesFor(entries, shape) {
  return entries
    .filter((entry) => entry.faceShapes.includes(shape))
    .map((entry) => entry.name);
}

function resolvePublicAsset(imageUrl) {
  const decoded = decodeURIComponent(imageUrl);
  const publicPath = decoded
    .replace(/^\/assets\//, "/assest/")
    .replace(/^\//, "");
  return path.join(projectRoot, "public", publicPath);
}

test("hairstyle recommendations contain the exact eight styles for every face shape", () => {
  assert.equal(hairstyleRecommendations.length, 48);
  assert.equal(new Set(hairstyleRecommendations.map((entry) => entry.id)).size, 48);
  assert.deepEqual(hairstyleNamesByShape, HAIRSTYLES_BY_SHAPE);

  for (const shape of SHAPES) {
    const entries = hairstyleRecommendations.filter((entry) =>
      entry.faceShapes.includes(shape),
    );
    assert.equal(entries.length, 8, `${shape} should have eight hairstyles`);
    assert.deepEqual(namesFor(hairstyleRecommendations, shape), HAIRSTYLES_BY_SHAPE[shape]);
    assert.equal(
      new Set(entries.map((entry) => entry.name)).size,
      8,
      `${shape} should not contain duplicate hairstyle cards`,
    );
  }
});

test("every hairstyle entry has complete guide data and a valid existing image", () => {
  for (const entry of hairstyleRecommendations) {
    assert.equal(entry.type, "hairstyle");
    assert.ok(entry.id);
    assert.ok(entry.name);
    assert.ok(entry.faceShapes.length === 1);
    assert.ok(entry.category);
    assert.ok(entry.description.length > 40);
    assert.ok(entry.maintenance);
    assert.ok(entry.hairLength);
    assert.ok(entry.hairTypes.length > 0);
    assert.ok(entry.hairDensity);
    assert.ok(entry.textureCompatibility.length > 20);
    assert.ok(entry.whyItSuits.length > 60);
    assert.ok(entry.faceShapeWhy[entry.faceShapes[0]].length > 60);
    assert.ok(entry.faceShapeAdvice[entry.faceShapes[0]].length > 20);
    assert.ok(Object.keys(entry.recommendedLengths).length >= 7);
    assert.ok(entry.products.length > 0);
    assert.ok(entry.stylingTips.length > 40);
    assert.ok(entry.trimmingFrequency);
    for (const field of HAIR_INSTRUCTIONS) {
      assert.ok(
        entry.barberInstructions[field]?.length > 20,
        `${entry.name} is missing ${field}`,
      );
    }
    assert.ok(
      fs.existsSync(resolvePublicAsset(entry.imageUrl)),
      `${entry.name} references a missing image: ${entry.imageUrl}`,
    );
  }
});

test("beard recommendations contain the exact eight styles for every face shape", () => {
  assert.equal(beardRecommendations.length, 48);
  assert.equal(new Set(beardRecommendations.map((entry) => entry.id)).size, 48);

  for (const shape of SHAPES) {
    const entries = beardRecommendations.filter((entry) =>
      entry.faceShapes.includes(shape),
    );
    assert.equal(entries.length, 8, `${shape} should have eight beards`);
    assert.deepEqual(namesFor(beardRecommendations, shape), BEARDS_BY_SHAPE[shape]);
    assert.equal(
      new Set(entries.map((entry) => entry.name)).size,
      8,
      `${shape} should not contain duplicate beard cards`,
    );
  }
});

test("every beard entry has complete guide data", () => {
  for (const entry of beardRecommendations) {
    assert.equal(entry.type, "beard");
    assert.ok(entry.id);
    assert.ok(entry.name);
    assert.ok(entry.faceShapes.length === 1);
    assert.ok(entry.category);
    assert.ok(entry.description.length > 40);
    assert.ok(entry.maintenance);
    assert.ok(entry.beardLength);
    assert.ok(entry.beardDensity);
    assert.ok(entry.whyItSuits.length > 60);
    assert.ok(entry.faceShapeAdvice.length > 20);
    assert.ok(entry.growthNote.length > 50);
    assert.ok(Object.keys(entry.recommendedLengths).length >= 6);
    assert.ok(entry.products.length > 0);
    assert.ok(entry.groomingTips.length > 0);
    assert.ok(entry.trimmingFrequency);
    for (const field of BEARD_INSTRUCTIONS) {
      assert.ok(
        entry.barberInstructions[field]?.length > 20,
        `${entry.name} is missing ${field}`,
      );
    }
  }
});
