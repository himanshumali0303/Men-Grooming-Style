import { useEffect } from "react";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  DEFAULT_TITLE,
  SITE_NAME,
} from "../config/site.js";
import useSiteAssets from "../hooks/useSiteAssets.js";

function getBaseUrl() {
  const configured = import.meta.env.VITE_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

function setMeta(attribute, key, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function absolutize(value, base) {
  if (Array.isArray(value)) return value.map((item) => absolutize(item, base));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => {
      if (
        ["url", "image", "logo"].includes(key) &&
        typeof entry === "string" &&
        entry.startsWith("/")
      ) {
        return [key, `${base}${entry}`];
      }
      return [key, absolutize(entry, base)];
    }),
  );
}

function setJsonLd(data) {
  const id = "seo-route-jsonld";
  let script = document.getElementById(id);
  if (!data) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export default function Seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_IMAGE,
  type = "website",
  noindex = false,
  jsonLd,
}) {
  const { assets } = useSiteAssets();
  const shareImage =
    image || assets["home.hero"]?.imageUrl || DEFAULT_IMAGE;

  useEffect(() => {
    const base = getBaseUrl();
    const routePath = path || window.location.pathname;
    const url = `${base}${routePath.startsWith("/") ? routePath : `/${routePath}`}`;
    const imageSource = shareImage;
    const imageUrl = imageSource
      ? imageSource.startsWith("http")
        ? imageSource
        : `${base}${imageSource.startsWith("/") ? imageSource : `/${imageSource}`}`
      : "";

    document.title = title;
    document.documentElement.lang = "en";
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:type", type);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:site_name", SITE_NAME);
    if (imageUrl) {
      setMeta("property", "og:image", imageUrl);
      setMeta("property", "og:image:alt", title);
      setMeta("name", "twitter:card", "summary_large_image");
      setMeta("name", "twitter:image", imageUrl);
    }
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setCanonical(url);
    setJsonLd(jsonLd ? absolutize(jsonLd, base) : null);

    return () => {
      setJsonLd(null);
    };
  }, [description, jsonLd, noindex, path, shareImage, title, type]);

  return null;
}
