import test from "node:test";
import assert from "node:assert/strict";
import {
  faceShapeImage,
  findOwnedShapeForPack,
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

test("findOwnedShapeForPack only uses active entitlements for the requested pack", () => {
  const entitlements = [
    { packId: "shape-pack", status: "active", faceShapes: ["oval", "square"] },
    { packId: "other-pack", status: "active", faceShapes: ["round"] },
    { packId: "shape-pack", status: "revoked", faceShapes: ["heart"] },
  ];

  assert.equal(
    findOwnedShapeForPack(entitlements, "shape-pack", ["round", "square", "oval"]),
    "square",
  );
  assert.equal(
    findOwnedShapeForPack(entitlements, "shape-pack", ["diamond", "heart"]),
    null,
  );
  assert.equal(
    findOwnedShapeForPack(
      [{ packId: "all-pack", status: "active", faceShapes: [] }],
      "all-pack",
      ["round", "oval"],
    ),
    "round",
  );
  assert.equal(findOwnedShapeForPack(entitlements, null, ["oval"]), null);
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
