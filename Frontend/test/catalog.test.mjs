import test from "node:test";
import assert from "node:assert/strict";
import {
  faceShapeImage,
  formatMaintenanceBadge,
  hasPurchasedCard,
  mergeFaceShapeCards,
  normalizeFaceShape,
  normalizeFaceShapes,
  normalizeStyle,
  resolveMediaUrl,
} from "../src/utils/catalog.js";

test("resolveMediaUrl keeps API media on the local assest path", () => {
  assert.equal(
    resolveMediaUrl("/assets/Hairstyles/Oval/Front.png"),
    "/assest/Hairstyles/Oval/Front.png",
  );
  assert.equal(
    resolveMediaUrl("/assest/Beards/Oval/Front.jpg"),
    "/assest/Beards/Oval/Front.jpg",
  );
  assert.equal(
    resolveMediaUrl("https://cdn.example.com/style.png"),
    "https://cdn.example.com/style.png",
  );
  assert.equal(resolveMediaUrl(null), "");
});

test("normalizeStyle preserves API access and normalizes media", () => {
  const style = normalizeStyle({
    slug: "angular-fringe",
    type: "hairstyle",
    name: "Angular Fringe",
    sourceIds: ["hair-round-angular-fringe"],
    recommendationId: "hair-round-angular-fringe",
    faceShapes: ["round"],
    imageUrl: "/assets/Hairstyles/Round/Angular Fringe/Front.png",
    media: {
      front: "/assets/Hairstyles/Round/Angular Fringe/Front.png",
      side: "/assets/Hairstyles/Round/Angular Fringe/Side.png",
    },
    access: {
      tier: "free",
      state: "free",
      packId: null,
      previewOnly: false,
    },
  });

  assert.equal(style.id, "hair-round-angular-fringe");
  assert.equal(style.type, "hairstyle");
  assert.equal(style.imageUrl, "/assest/Hairstyles/Round/Angular Fringe/Front.png");
  assert.equal(style.media.side, "/assest/Hairstyles/Round/Angular Fringe/Side.png");
  assert.deepEqual(style.faceShapes, ["round"]);
  assert.equal(style.access.state, "free");
});

test("normalizeStyle falls back to the slug when summaries omit recommendation ids", () => {
  const style = normalizeStyle({
    slug: "classic-side-part",
    type: "hairstyle",
    name: "Classic Side Part",
  });

  assert.equal(style.id, "classic-side-part");
  assert.equal(style.recommendationId, null);
  assert.equal(style.media.front, "");
  assert.equal(style.imageUrl, "");
});

test("only the purchased card entitlement is considered owned", () => {
  const entitlements = [
    {
      packId: "shape-pack",
      status: "active",
      recommendationId: "hair-oval-crew-cut",
      styleType: "hairstyle",
    },
    {
      packId: "shape-pack",
      status: "revoked",
      recommendationId: "hair-round-crew-cut",
      styleType: "hairstyle",
    },
  ];

  assert.equal(
    hasPurchasedCard(entitlements, "hair-oval-crew-cut", "hairstyle"),
    true,
  );
  assert.equal(
    hasPurchasedCard(entitlements, "hair-round-crew-cut", "hairstyle"),
    false,
  );
  assert.equal(
    hasPurchasedCard(entitlements, "hair-oval-crew-cut", "beard"),
    false,
  );
  assert.equal(
    hasPurchasedCard(entitlements, "hair-square-crew-cut", "hairstyle"),
    false,
  );
  assert.equal(hasPurchasedCard([], "hair-oval-crew-cut", "hairstyle"), false);
});

test("maintenance badges use the short MID label", () => {
  assert.equal(formatMaintenanceBadge("Medium maintenance"), "MID");
  assert.equal(formatMaintenanceBadge("Low"), "LOW");
  assert.equal(formatMaintenanceBadge("High maintenance"), "HIGH");
});

test("normalizeFaceShapes preserves backend order and support metadata", () => {
  const shapes = normalizeFaceShapes([
    {
      id: "oval",
      name: "Oval",
      description: "Balanced proportions.",
      illustration: "oval",
      recommendationSupported: true,
    },
    {
      id: "triangle",
      name: "Triangle",
      description: "Narrow forehead with a wider jawline.",
      illustration: "triangle",
      recommendationSupported: false,
    },
  ]);

  assert.deepEqual(
    shapes.map((shape) => shape.id),
    ["oval", "triangle"],
  );
  assert.equal(shapes[0].image, "/assest/Face%20Shape/OVAL.png");
  assert.equal(shapes[0].disabled, false);
  assert.equal(shapes[1].image, null);
  assert.equal(shapes[1].disabled, true);
  assert.equal(faceShapeImage("oblong"), "/assest/Face%20Shape/OBLONG.png");
  assert.equal(faceShapeImage("triangle"), null);
});

test("normalizeFaceShape falls back to the shape id for missing display data", () => {
  const shape = normalizeFaceShape({ id: "round" });

  assert.equal(shape.name, "Round");
  assert.equal(shape.description, "");
  assert.equal(shape.illustration, "round");
  assert.equal(shape.recommendationSupported, true);
});

test("merged face-shape cards render six choices and combine heart and triangle", () => {
  const shapes = normalizeFaceShapes([
    { id: "oval", name: "Oval", recommendationSupported: true },
    { id: "round", name: "Round", recommendationSupported: true },
    { id: "square", name: "Square", recommendationSupported: true },
    { id: "oblong", name: "Oblong", recommendationSupported: true },
    { id: "heart", name: "Heart", recommendationSupported: true },
    { id: "diamond", name: "Diamond", recommendationSupported: true },
    {
      id: "triangle",
      name: "Triangle",
      recommendationSupported: false,
      image: "/media/triangle.webp",
    },
  ]);

  assert.equal(shapes.length, 6);
  assert.deepEqual(
    shapes.map((shape) => shape.id),
    ["oval", "round", "square", "oblong", "heart", "diamond"],
  );
  const combined = shapes.find((shape) => shape.id === "heart");
  assert.equal(combined.name, "Heart / Triangle");
  assert.deepEqual(combined.aliases, ["heart", "triangle"]);
  assert.equal(combined.disabled, false);

  const celebrityCards = mergeFaceShapeCards([
    { id: "heart", name: "Heart", celebrities: [{ name: "Chris Pine" }] },
    { id: "triangle", name: "Triangle", celebrities: [{ name: "Test Face" }] },
  ]);
  assert.equal(celebrityCards.length, 1);
  assert.equal(celebrityCards[0].name, "Heart / Triangle");
  assert.equal(celebrityCards[0].celebrities.length, 2);
});
