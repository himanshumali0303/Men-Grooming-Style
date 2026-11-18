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

  const backendImage = resolveMediaUrl(
    shape.imageUrl || shape.imagePreviewUrl || "",
  );

  return {
    ...shape,
    id: String(shape.id),
    name: shape.name || FACE_SHAPE_LABELS[shape.id] || String(shape.id),
    description: shape.description || "",
    illustration,
    recommendationSupported,
    image: backendImage || faceShapeImage(illustration),
    disabled: !recommendationSupported,
  };
}

export function mergeFaceShapeCards(shapes) {
  const list = Array.isArray(shapes) ? shapes : [];
  const heart = list.find((shape) => shape.id === "heart");
  const triangle = list.find((shape) => shape.id === "triangle");
  if (!heart || !triangle) return list;

  const aliases = [
    ...new Set([
      ...(heart.aliases || ["heart"]),
      ...(triangle.aliases || ["triangle"]),
    ]),
  ];
  const celebrities = [...(heart.celebrities || []), ...(triangle.celebrities || [])];
  const seenCelebrities = new Set();
  const merged = {
    ...heart,
    name: "Heart / Triangle",
    description:
      "Heart and triangle faces place width differently across the forehead and jaw. Use the recommended styles below as a starting point.",
    aliases,
    celebrities: celebrities.filter((person) => {
      const key = person.slug || person.name;
      if (!key || seenCelebrities.has(key)) return false;
      seenCelebrities.add(key);
      return true;
    }),
    image: heart.image || triangle.image,
    recommendationSupported: Boolean(
      heart.recommendationSupported || triangle.recommendationSupported,
    ),
    disabled: !(heart.recommendationSupported || triangle.recommendationSupported),
  };

  return list
    .filter((shape) => shape.id !== "triangle")
    .map((shape) => (shape.id === "heart" ? merged : shape));
}

export function normalizeFaceShapes(shapes) {
  return mergeFaceShapeCards(
    (Array.isArray(shapes) ? shapes : [])
      .map(normalizeFaceShape)
      .filter(Boolean),
  );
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

export function formatMaintenanceBadge(value) {
  const level = String(value || "")
    .trim()
    .split(/\s+/)[0]
    .toUpperCase();
  return level === "MEDIUM" ? "MID" : level;
}

export function hasPurchasedCard(
  entitlements,
  recommendationId,
  styleType,
) {
  if (!recommendationId || !styleType) return false;
  return (entitlements || []).some(
    (entitlement) =>
      entitlement.status === "active" &&
      entitlement.recommendationId === recommendationId &&
      entitlement.styleType === styleType,
  );
}

export function entitlementAccessKey(entitlements) {
  return (entitlements || [])
    .map(
      (entitlement) =>
        `${entitlement.status}:${entitlement.packId}:${
          entitlement.recommendationId || ""
        }:${entitlement.styleType || ""}`,
    )
    .sort()
    .join("|");
}
