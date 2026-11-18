import { writeFile } from "node:fs/promises";
import { beardCatalog, hairstyleCatalog } from "../src/data/styleCatalog.js";

const siteUrl = (
  process.env.VITE_SITE_URL ||
  process.env.SITE_URL ||
  "https://stylemylook.com"
).replace(/\/+$/, "");

const routes = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/hairstyles", changefreq: "weekly", priority: "0.9" },
  { path: "/beard-styles", changefreq: "weekly", priority: "0.9" },
  { path: "/face-shapes", changefreq: "monthly", priority: "0.8" },
  { path: "/celebrities", changefreq: "monthly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/disclaimer", changefreq: "yearly", priority: "0.4" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.4" },
  { path: "/terms", changefreq: "yearly", priority: "0.4" },
  ...hairstyleCatalog.map((style) => ({
    path: `/hairstyles/${style.slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
  ...beardCatalog.map((style) => ({
    path: `/beard-styles/${style.slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route.path}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Disallow: /api/
Disallow: /admin/
Disallow: /favorites

Sitemap: ${siteUrl}/sitemap.xml
`;

await writeFile("public/sitemap.xml", sitemap, "utf8");
await writeFile("public/robots.txt", robots, "utf8");

console.log(`SEO files generated for ${siteUrl}`);
if (!process.env.VITE_SITE_URL && !process.env.SITE_URL) {
  console.warn(
    "Set VITE_SITE_URL to the production origin before deploying so canonical URLs and the sitemap are correct.",
  );
}
