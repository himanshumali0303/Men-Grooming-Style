import { fetchMediaBlob, isProtectedMediaUrl } from "../lib/api.js";
import { resolveMediaUrl } from "./catalog.js";

export function absoluteMediaUrl(path) {
  const src = resolveMediaUrl(path);
  if (!src) return "";
  if (/^(https?:|blob:|data:)/i.test(src)) return src;
  const base = typeof window !== "undefined" ? window.location.origin : "";
  return new URL(src, base || "http://localhost").href;
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function toEmbeddableImageUrl(path) {
  if (!path) return "";
  if (isProtectedMediaUrl(path)) {
    const blob = await fetchMediaBlob(path);
    return readAsDataUrl(blob);
  }
  return absoluteMediaUrl(path);
}

export async function toEmbeddableImageUrls(paths) {
  return Promise.all(
    (paths || []).map(async ({ label, path }) => {
      try {
        return { label, src: await toEmbeddableImageUrl(path) };
      } catch {
        return { label, src: "" };
      }
    }),
  );
}
