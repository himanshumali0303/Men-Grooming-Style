import { beardRecommendations } from "./beardRecommendations.js";
import { hairstyleRecommendations } from "./hairstyleRecommendations.js";

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildCatalog(items, type) {
  const bySlug = new Map();

  items.forEach((item) => {
    const slug = slugify(item.name);
    const existing = bySlug.get(slug);

    if (!existing) {
      bySlug.set(slug, {
        ...item,
        slug,
        type,
        faceShapes: [...new Set(item.faceShapes || [])],
        faceShapeWhy:
          item.faceShapeWhy && typeof item.faceShapeWhy === "object"
            ? { ...item.faceShapeWhy }
            : item.faceShapeWhy,
        faceShapeAdvice:
          item.faceShapeAdvice && typeof item.faceShapeAdvice === "object"
            ? { ...item.faceShapeAdvice }
            : item.faceShapeAdvice,
      });
      return;
    }

    existing.faceShapes = [
      ...new Set([...existing.faceShapes, ...(item.faceShapes || [])]),
    ];
    if (item.faceShapeWhy && typeof item.faceShapeWhy === "object") {
      existing.faceShapeWhy = {
        ...(existing.faceShapeWhy || {}),
        ...item.faceShapeWhy,
      };
    }
    if (item.faceShapeAdvice && typeof item.faceShapeAdvice === "object") {
      existing.faceShapeAdvice = {
        ...(existing.faceShapeAdvice || {}),
        ...item.faceShapeAdvice,
      };
    }
  });

  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const hairstyleCatalog = buildCatalog(
  hairstyleRecommendations,
  "hairstyle",
);
export const beardCatalog = buildCatalog(beardRecommendations, "beard");

export function getHairstyleBySlug(slug) {
  return hairstyleCatalog.find((style) => style.slug === slug) || null;
}

export function getBeardBySlug(slug) {
  return beardCatalog.find((style) => style.slug === slug) || null;
}

export function getHairstylesForShape(faceShape) {
  return hairstyleCatalog.filter((style) =>
    style.faceShapes.includes(faceShape),
  );
}

export function getBeardsForShape(faceShape) {
  return beardCatalog.filter((style) => style.faceShapes.includes(faceShape));
}
