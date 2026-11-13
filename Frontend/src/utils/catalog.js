export const FACE_SHAPE_LABELS = {
  oval: "Oval",
  round: "Round",
  square: "Square",
  heart: "Heart",
  diamond: "Diamond",
  oblong: "Oblong",
  triangle: "Triangle",
};

const FACE_IMAGE_NAMES = new Set([
  "DIAMOND",
  "HEART",
  "OBLONG",
  "OVAL",
  "ROUND",
  "SQUARE",
]);

export function faceShapeImage(illustration) {
  const name = String(illustration || "")
    .trim()
    .toUpperCase();
  if (!FACE_IMAGE_NAMES.has(name)) return null;
  return `/assest/Face%20Shape/${name}.png`;
}

export function normalizeFaceShape(shape) {
  if (!shape?.id) return null;
  const illustration = shape.illustration || shape.id;
  const recommendationSupported = shape.recommendationSupported !== false;

  return {
    ...shape,
    id: String(shape.id),
    name: shape.name || FACE_SHAPE_LABELS[shape.id] || String(shape.id),
    description: shape.description || "",
    illustration,
    recommendationSupported,
    image: faceShapeImage(illustration),
    disabled: !recommendationSupported,
  };
}

export function normalizeFaceShapes(shapes) {
  return (Array.isArray(shapes) ? shapes : [])
    .map(normalizeFaceShape)
    .filter(Boolean);
}

export function resolveMediaUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return path.startsWith("/assets/")
    ? path.replace("/assets/", "/assest/")
    : path;
}

export function normalizeStyleType(type) {
  return type === "beard" || type === "beards" ? "beard" : "hairstyle";
}

export function normalizeStyle(item) {
  if (!item) return null;

  const type = normalizeStyleType(item.type);
  const media = item.media || {};
  const normalizedMedia = {
    ...media,
    front: resolveMediaUrl(media.front),
    side: resolveMediaUrl(media.side),
    back: resolveMediaUrl(media.back),
  };

  return {
    ...item,
    id:
      item.recommendationId ||
      item.sourceId ||
      item.sourceIds?.[0] ||
      item.slug,
    recommendationId:
      item.recommendationId || item.sourceId || item.sourceIds?.[0] || null,
    type,
    faceShapes: Array.isArray(item.faceShapes) ? item.faceShapes : [],
    media: normalizedMedia,
    imageUrl:
      resolveMediaUrl(item.imageUrl) || normalizedMedia.front || "",
  };
}

export function findOwnedShapeForPack(entitlements, packId, faceShapes = []) {
  if (!packId || !Array.isArray(faceShapes) || faceShapes.length === 0) {
    return null;
  }

  const matching = (entitlements || []).filter(
    (entitlement) =>
      entitlement.status === "active" && entitlement.packId === packId,
  );

  if (matching.length === 0) return null;

  const grantsAllShapes = matching.some(
    (entitlement) =>
      !Array.isArray(entitlement.faceShapes) ||
      entitlement.faceShapes.length === 0,
  );
  if (grantsAllShapes) return faceShapes[0];

  const ownedShapes = new Set(
    matching.flatMap((entitlement) => entitlement.faceShapes || []),
  );
  return faceShapes.find((shape) => ownedShapes.has(shape)) || null;
}

export function entitlementAccessKey(entitlements) {
  return (entitlements || [])
    .map(
      (entitlement) =>
        `${entitlement.status}:${entitlement.packId}:${(
          entitlement.faceShapes || []
        )
          .slice()
          .sort()
          .join(",")}`,
    )
    .sort()
    .join("|");
}
