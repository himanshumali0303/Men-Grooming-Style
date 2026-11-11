import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beardCatalog, slugify } from "../src/data/styleCatalog.js";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "assest",
  "Beards",
);
const MANIFEST_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "data",
  "beardImageManifest.js",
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
const FRONT_NAMES = ["front", "front-view", "front view"];
const SIDE_NAMES = ["side", "side-view", "side view"];

async function listDirectories(directory) {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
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
  const normalizedBaseNames = new Set(baseNames.map((name) => name.toLowerCase()));
  const candidates = files.filter((file) => {
    const extension = path.extname(file).toLowerCase();
    const base = path.basename(file, extension).toLowerCase();
    return IMAGE_EXTENSIONS.includes(extension) && normalizedBaseNames.has(base);
  });

  candidates.sort((a, b) => {
    const aExt = path.extname(a).toLowerCase();
    const bExt = path.extname(b).toLowerCase();
    return IMAGE_EXTENSIONS.indexOf(aExt) - IMAGE_EXTENSIONS.indexOf(bExt);
  });

  return candidates[0] || null;
}

function assetUrl(shapeFolder, styleFolder, fileName) {
  return `/assest/Beards/${[shapeFolder, styleFolder, fileName]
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

await mkdir(ROOT, { recursive: true });

const styleNames = [...new Set(beardCatalog.map((style) => style.name))].sort((a, b) =>
  a.localeCompare(b),
);

for (const shape of FACE_SHAPES) {
  for (const styleName of styleNames) {
    await mkdir(path.join(ROOT, shape.folder, styleName), { recursive: true });
  }
}

const manifest = {};
const shapeFolders = await listDirectories(ROOT);

for (const shape of FACE_SHAPES) {
  const actualShapeFolder = findCaseInsensitive(shapeFolders, shape.folder) || shape.folder;
  const styleFolders = await listDirectories(path.join(ROOT, actualShapeFolder));

  for (const styleName of styleNames) {
    const actualStyleFolder =
      findCaseInsensitive(styleFolders, styleName) || styleName;
    const stylePath = path.join(ROOT, actualShapeFolder, actualStyleFolder);
    let files = [];

    try {
      const entries = await readdir(stylePath, { withFileTypes: true });
      files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }

    const front = findImage(files, FRONT_NAMES);
    const side = findImage(files, SIDE_NAMES);

    if (!front && !side) continue;

    manifest[`${shape.id}:${slugify(styleName)}`] = {
      front: front ? assetUrl(actualShapeFolder, actualStyleFolder, front) : null,
      side: side ? assetUrl(actualShapeFolder, actualStyleFolder, side) : null,
    };
  }
}

const source = `export const beardImageManifest = ${JSON.stringify(manifest, null, 2)};\n\nexport default beardImageManifest;\n`;
const existing = await readManifestSource();

if (existing !== source) {
  await writeFile(MANIFEST_FILE, source, "utf8");
}

console.log(
  `Beard folders ready: ${styleNames.length} styles × ${FACE_SHAPES.length} shapes; ${Object.keys(manifest).length} styles with images.`,
);
