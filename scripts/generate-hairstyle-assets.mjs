import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hairstyleRecommendations } from "../src/data/hairstyleRecommendations.js";
import { slugify } from "../src/data/styleCatalog.js";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "assest",
  "Hairstyles",
);
const MANIFEST_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "data",
  "hairstyleImageManifest.js",
);

const FACE_SHAPES = [
  { id: "oval", folder: "Oval" },
  { id: "square", folder: "Square" },
  { id: "oblong", folder: "Oblong" },
  { id: "heart", folder: "Heart" },
  { id: "diamond", folder: "Diamond" },
  { id: "round", folder: "Round" },
];

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const VIEW_NAMES = {
  front: ["front", "front-view", "front view"],
  side: ["side", "side-view", "side view"],
  back: ["back", "back-view", "back view"],
};

async function listDirectories(directory) {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
}

function findCaseInsensitive(values, target) {
  const normalized = target.toLowerCase();
  return values.find((value) => value.toLowerCase() === normalized) || null;
}

function findImage(files, baseNames) {
  const normalizedBaseNames = new Set(
    baseNames.map((name) => name.toLowerCase()),
  );
  const candidates = files.filter((file) => {
    const extension = path.extname(file).toLowerCase();
    const base = path.basename(file, extension).toLowerCase();
    return (
      IMAGE_EXTENSIONS.includes(extension) && normalizedBaseNames.has(base)
    );
  });

  candidates.sort((a, b) => {
    const aExt = path.extname(a).toLowerCase();
    const bExt = path.extname(b).toLowerCase();
    return IMAGE_EXTENSIONS.indexOf(aExt) - IMAGE_EXTENSIONS.indexOf(bExt);
  });

  return candidates[0] || null;
}

function assetUrl(shapeFolder, styleFolder, fileName) {
  return `/assest/Hairstyles/${[shapeFolder, styleFolder, fileName]
    .map(encodeURIComponent)
    .join("/")}`;
}

async function readManifestSource() {
  try {
    return await readFile(MANIFEST_FILE, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return "";
    throw error;
  }
}

const shapeFolders = await listDirectories(ROOT);
const manifest = {};
let styleCount = 0;
let missingViews = 0;

for (const shape of FACE_SHAPES) {
  const names = [
    ...new Set(
      hairstyleRecommendations
        .filter((hairstyle) => hairstyle.faceShapes.includes(shape.id))
        .map((hairstyle) => hairstyle.name),
    ),
  ];
  const actualShapeFolder =
    findCaseInsensitive(shapeFolders, shape.folder) || shape.folder;
  const styleFolders = await listDirectories(
    path.join(ROOT, actualShapeFolder),
  );

  for (const styleName of names) {
    styleCount += 1;
    const actualStyleFolder =
      findCaseInsensitive(styleFolders, styleName) || styleName;
    const stylePath = path.join(
      ROOT,
      actualShapeFolder,
      actualStyleFolder,
    );
    let files = [];

    try {
      const entries = await readdir(stylePath, { withFileTypes: true });
      files = entries
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }

    const images = Object.fromEntries(
      Object.entries(VIEW_NAMES).map(([view, fileNames]) => {
        const file = findImage(files, fileNames);
        return [
          view,
          file ? assetUrl(actualShapeFolder, actualStyleFolder, file) : null,
        ];
      }),
    );

    if (!images.front && !images.side && !images.back) continue;
    if (!images.front || !images.side || !images.back) missingViews += 1;

    manifest[`${shape.id}:${slugify(styleName)}`] = images;
  }
}

const source = `export const hairstyleImageManifest = ${JSON.stringify(
  manifest,
  null,
  2,
)};\n\nexport default hairstyleImageManifest;\n`;
const existing = await readManifestSource();

if (existing !== source) {
  await writeFile(MANIFEST_FILE, source, "utf8");
}

console.log(
  `Hairstyle images mapped: ${Object.keys(manifest).length}/${styleCount} styles; ${missingViews} styles with a missing view.`,
);
