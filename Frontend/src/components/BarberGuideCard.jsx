import React, { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Download,
  Layers,
  Ruler,
  Scissors,
  Sparkles,
} from "lucide-react";
import HairstyleAngleMedia from "./HairstyleAngleMedia.jsx";
import { toEmbeddableImageUrls } from "../utils/media.js";
import printHtml from "../utils/printHtml.js";
import "../styles/barber-guide-card.css";

const FACE_SHAPE_LABELS = {
  oval: "Oval",
  round: "Round",
  square: "Square",
  heart: "Heart",
  diamond: "Diamond",
  oblong: "Oblong",
};

const INSTRUCTION_FIELDS = [
  { key: "sides", label: "Sides", hint: "Length & cutting technique" },
  { key: "fade", label: "Fade / Taper", hint: "Blend height" },
  { key: "top", label: "Top", hint: "Length & volume" },
  { key: "texture", label: "Texture", hint: "Layering & point cutting" },
  { key: "front", label: "Front", hint: "Fringe & styling direction" },
  { key: "back", label: "Back", hint: "Nape & length" },
  { key: "blending", label: "Blending", hint: "Top-to-side transition" },
  { key: "hairline", label: "Hairline", hint: "Front edge finish" },
  { key: "neckline", label: "Neckline", hint: "Nape clean-up" },
  { key: "finalStyling", label: "Final styling", hint: "Finish & product placement" },
];

const LENGTH_LABELS = {
  top: "Top",
  front: "Front",
  sides: "Sides",
  back: "Back",
  structure: "Structure",
  volume: "Volume",
  textureFinish: "Finish",
};

function formatList(value, fallback = "Not specified") {
  if (Array.isArray(value) && value.length > 0) return value.join(", ");
  if (typeof value === "string" && value.trim()) return value;
  return fallback;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

function getInstruction(hairstyle, key) {
  const value = hairstyle.barberInstructions?.[key];
  if (value && String(value).trim()) return value;
  if (key === "blending" && hairstyle.blend) return hairstyle.blend;
  return "Ask your barber to adapt this area to your hair texture and preferences.";
}

function getRecommendedFaceShapes(hairstyle) {
  if (!Array.isArray(hairstyle.faceShapes) || hairstyle.faceShapes.length === 0) {
    return "Ask your barber";
  }
  return hairstyle.faceShapes
    .map((shape) => FACE_SHAPE_LABELS[shape] || shape)
    .join(", ");
}

function getFaceShapeWhy(hairstyle, faceShape) {
  return (
    hairstyle.faceShapeWhy?.[faceShape] ||
    hairstyle.whyItSuits ||
    "Your barber can confirm how this shape works with your hair and growth pattern."
  );
}

function getFaceShapeAdvice(hairstyle, faceShape) {
  return (
    hairstyle.faceShapeAdvice?.[faceShape] ||
    "Ask your barber to adjust the length and balance to your hairline and styling preference."
  );
}

function getLengthEntries(hairstyle) {
  const lengths = hairstyle.recommendedLengths;
  if (!lengths || typeof lengths !== "object") return [];
  return Object.entries(lengths).filter(([, value]) => Boolean(value));
}

function getInstructionWide(key) {
  return key === "blending" || key === "finalStyling";
}

function buildReferenceCards(images, name) {
  return (images || [])
    .map(({ label, src }) =>
      src
        ? `<figure class="reference-card">
            <img src="${escapeHtml(src)}" alt="${escapeHtml(name)} ${escapeHtml(label.toLowerCase())} reference">
            <figcaption>${escapeHtml(label)}</figcaption>
          </figure>`
        : `<figure class="reference-card reference-card--empty">
            <div><strong>${escapeHtml(label)}</strong><span>Reference not available</span></div>
          </figure>`,
    )
    .join("");
}

function buildGuideHtml(hairstyle, faceShape, images = []) {
  const name = escapeHtml(hairstyle.name);
  const faceShapeLabel = escapeHtml(
    FACE_SHAPE_LABELS[faceShape] || faceShape || "Not specified",
  );
  const recommendedShapes = escapeHtml(getRecommendedFaceShapes(hairstyle));
  const hairTypes = escapeHtml(formatList(hairstyle.hairTypes));
  const hairLength = escapeHtml(hairstyle.hairLength || "Not specified");
  const density = escapeHtml(hairstyle.hairDensity || "Ask your barber");
  const textureCompatibility = escapeHtml(
    hairstyle.textureCompatibility ||
      "Ask your barber to confirm how your texture will sit in this shape.",
  );
  const maintenance = escapeHtml(hairstyle.maintenance || "Not specified");
  const trimmingFrequency = escapeHtml(
    hairstyle.trimmingFrequency || hairstyle.upkeep || "Ask your barber",
  );
  const category = escapeHtml(hairstyle.category || "Hairstyle");
  const description = escapeHtml(
    hairstyle.description ||
      "A tailored cut selected for your face shape and hair profile.",
  );
  const whyItSuits = escapeHtml(getFaceShapeWhy(hairstyle, faceShape));
  const faceShapeAdvice = escapeHtml(getFaceShapeAdvice(hairstyle, faceShape));
  const upkeep = escapeHtml(hairstyle.upkeep || "Ask your barber for a timeframe.");
  const stylingTips = escapeHtml(
    hairstyle.stylingTips ||
      "Use a small amount of product suited to your hair type and style as desired.",
  );
  const products = escapeHtml(
    formatList(hairstyle.products, "Ask your barber for a suitable product."),
  );

  const instructionRows = INSTRUCTION_FIELDS.map(
    (field) => `<tr>
      <th>${escapeHtml(field.label)}</th>
      <td>${escapeHtml(getInstruction(hairstyle, field.key))}</td>
    </tr>`,
  ).join("");

  const lengthRows = getLengthEntries(hairstyle)
    .map(
      ([key, value]) => `<tr>
        <th>${escapeHtml(LENGTH_LABELS[key] || key)}</th>
        <td>${escapeHtml(value)}</td>
      </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>StyleMyLook Barber Guide - ${name}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px;
      color: #1f201d;
      background: #ffffff;
      font-family: Inter, "Segoe UI", Arial, sans-serif;
      font-size: 13px;
      line-height: 1.65;
    }
    .sheet { max-width: 780px; margin: 0 auto; }
    .brand {
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: #a9825b;
    }
    .brand-sub {
      margin-top: 3px;
      font-size: 9px;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #77766f;
    }
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 18px;
      border-bottom: 1px solid #e5ddd0;
    }
    .report-title {
      margin: 18px 0 4px;
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 30px;
      line-height: 1.12;
      letter-spacing: -0.02em;
    }
    .report-subtitle { margin: 0; color: #77766f; font-size: 12px; }
    .date { color: #77766f; font-size: 11px; white-space: nowrap; }
    .reference-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      margin-top: 22px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .reference-card {
      margin: 0;
      overflow: hidden;
      border: 1px solid #e5ddd0;
      border-radius: 12px;
      background: #faf7f1;
    }
    .reference-card img {
      display: block;
      width: 100%;
      height: 220px;
      object-fit: contain;
      background: #f3eee5;
    }
    .reference-card figcaption {
      padding: 7px 9px;
      color: #77766f;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-align: center;
      text-transform: uppercase;
    }
    .reference-card--empty {
      display: grid;
      min-height: 220px;
      place-items: center;
      background:
        radial-gradient(circle at 50% 22%, rgba(169, 130, 91, 0.13), transparent 52%),
        #faf7f1;
      text-align: center;
    }
    .reference-card--empty strong {
      display: block;
      color: #a9825b;
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .reference-card--empty span {
      display: block;
      margin-top: 4px;
      color: #8c867d;
      font-size: 10px;
    }
    .hero { margin-top: 18px; }
    .hero h2 {
      margin: 0 0 4px;
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 24px;
      letter-spacing: -0.01em;
    }
    .lede {
      margin: 0 0 12px;
      color: #4f514c;
      font-size: 12px;
      line-height: 1.6;
    }
    .facts {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .fact {
      padding: 10px 12px;
      border: 1px solid #ece5d9;
      border-radius: 9px;
      background: #faf7f1;
    }
    .fact-label {
      display: block;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #8c867d;
    }
    .fact-value {
      display: block;
      margin-top: 3px;
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 12px;
      font-weight: 700;
      color: #252622;
    }
    .section {
      margin-top: 22px;
      padding-top: 16px;
      border-top: 1px solid #e5ddd0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .section h3 {
      margin: 0 0 8px;
      font-family: Manrope, "Segoe UI", Arial, sans-serif;
      font-size: 15px;
      letter-spacing: 0.01em;
    }
    .section p { margin: 0; color: #4f514c; }
    .why {
      padding: 14px 16px;
      border-left: 3px solid #b38a5e;
      border-radius: 0 9px 9px 0;
      background: #faf6ef;
    }
    .advice {
      margin: 8px 0 0;
      color: #4f514c;
      font-size: 12px;
    }
    .advice strong { color: #252622; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th, td {
      padding: 9px 10px;
      text-align: left;
      vertical-align: top;
      border-bottom: 1px solid #ece5d9;
    }
    th {
      width: 28%;
      color: #77766f;
      font-size: 10px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    td { color: #333530; }
    tr:last-child th, tr:last-child td { border-bottom: 0; }
    .care-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .care-card {
      padding: 12px;
      border: 1px solid #ece5d9;
      border-radius: 9px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .care-card span {
      display: block;
      margin-bottom: 4px;
      color: #8c867d;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    .care-card p { font-size: 12px; }
    .footer {
      margin-top: 26px;
      padding-top: 14px;
      border-top: 1px solid #e5ddd0;
      color: #77766f;
      font-size: 10px;
      line-height: 1.6;
    }
    @media print {
      body { padding: 0; }
      .reference-grid { break-inside: avoid; }
      .reference-card img { height: 190px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="report-header">
      <div>
        <div class="brand">StyleMyLook</div>
        <div class="brand-sub">Men's Grooming Studio</div>
      </div>
      <div class="date">${escapeHtml(new Date().toLocaleDateString())}</div>
    </div>

    <h1 class="report-title">Barber Recommendation Guide</h1>
    <p class="report-subtitle">Prepared for your consultation. Show this page to your barber.</p>

    <div class="reference-grid">
      ${buildReferenceCards(images, hairstyle.name)}
    </div>

    <div class="hero">
      <div>
        <h2>${name}</h2>
        <p class="lede"><strong>${category}</strong> · ${description}</p>
        <div class="facts">
          <div class="fact"><span class="fact-label">Face shape</span><span class="fact-value">${faceShapeLabel}</span></div>
          <div class="fact"><span class="fact-label">Recommended for</span><span class="fact-value">${recommendedShapes}</span></div>
          <div class="fact"><span class="fact-label">Hair length</span><span class="fact-value">${hairLength}</span></div>
          <div class="fact"><span class="fact-label">Hair types</span><span class="fact-value">${hairTypes}</span></div>
          <div class="fact"><span class="fact-label">Density</span><span class="fact-value">${density}</span></div>
          <div class="fact"><span class="fact-label">Maintenance</span><span class="fact-value">${maintenance}</span></div>
          <div class="fact"><span class="fact-label">Trim cycle</span><span class="fact-value">${trimmingFrequency}</span></div>
        </div>
      </div>
    </div>

    <div class="section">
      <h3>Why This Style Suits You</h3>
      <div class="why"><p>${whyItSuits}</p></div>
      <p class="advice"><strong>Barber note:</strong> ${faceShapeAdvice}</p>
    </div>

    <div class="section">
      <h3>Recommended Lengths</h3>
      <table><tbody>${lengthRows}</tbody></table>
    </div>

    <div class="section">
      <h3>Hair Type &amp; Texture</h3>
      <p>${textureCompatibility}</p>
    </div>

    <div class="section">
      <h3>Barber Instructions</h3>
      <table><tbody>${instructionRows}</tbody></table>
    </div>

    <div class="section">
      <h3>Maintenance &amp; Styling</h3>
      <div class="care-grid">
        <div class="care-card"><span>Upkeep</span><p>${upkeep}</p></div>
        <div class="care-card"><span>Trim cycle</span><p>${trimmingFrequency}</p></div>
        <div class="care-card"><span>Daily styling</span><p>${stylingTips}</p></div>
        <div class="care-card"><span>Products</span><p>${products}</p></div>
      </div>
    </div>

    <div class="footer">
      This guide offers general styling suggestions. Your barber should adapt the final cut to your hair texture, density, hairline, and personal preferences.
      <br>Generated by StyleMyLook.
    </div>
  </div>
</body>
</html>`;
}

export default function BarberGuideCard({
  hairstyle,
  faceShape,
  saved = false,
  onSave,
  showSave = true,
}) {
  const [exportState, setExportState] = useState("idle");

  const faceShapeLabel = FACE_SHAPE_LABELS[faceShape] || faceShape || "Not specified";
  const recommendedShapes = getRecommendedFaceShapes(hairstyle);
  const hairTypes = formatList(hairstyle.hairTypes);
  const hairLength = hairstyle.hairLength || "Not specified";
  const density = hairstyle.hairDensity || "Ask your barber";
  const textureCompatibility =
    hairstyle.textureCompatibility ||
    "Ask your barber to confirm how your texture will sit in this shape.";
  const maintenance = hairstyle.maintenance || "Not specified";
  const trimmingFrequency =
    hairstyle.trimmingFrequency || hairstyle.upkeep || "Ask your barber";
  const category = hairstyle.category || "Hairstyle";
  const description =
    hairstyle.description ||
    "A tailored cut selected for your face shape and hair profile.";
  const whyItSuits = getFaceShapeWhy(hairstyle, faceShape);
  const faceShapeAdvice = getFaceShapeAdvice(hairstyle, faceShape);
  const lengthEntries = getLengthEntries(hairstyle);
  const upkeep = hairstyle.upkeep || "Ask your barber for a timeframe.";
  const stylingTips =
    hairstyle.stylingTips ||
    "Use a small amount of product suited to your hair type and style as desired.";
  const products = formatList(
    hairstyle.products,
    "Ask your barber for a suitable product.",
  );

  const handleDownload = async () => {
    if (exportState === "preparing") return;
    setExportState("preparing");
    const media = hairstyle.media || {};
    const images = await toEmbeddableImageUrls([
      { label: "Front", path: media.front || hairstyle.imageUrl },
      { label: "Side", path: media.side },
      { label: "Back", path: media.back },
    ]);
    const html = buildGuideHtml(hairstyle, faceShape, images);
    const opened = printHtml(html);
    setExportState(opened ? "idle" : "error");
    if (!opened) {
      window.setTimeout(() => setExportState("idle"), 4000);
    }
  };

  return (
    <section
      className="barber-guide-card barber-guide-card--hairstyle"
      aria-labelledby="barber-guide-card-title"
    >
      <header className="bgc-header">
        <div>
          <span className="bgc-eyebrow">
            <Scissors size={14} aria-hidden="true" />
            Barber Recommendation Guide
          </span>
          <h2 id="barber-guide-card-title">Your selected cut, explained.</h2>
          <p>
            Review the shape, the reason it works, and the details to show your
            barber. Everything updates with your selected hairstyle.
          </p>
        </div>
        <span className="bgc-face-badge">
          <span>Face shape</span>
          <strong>{faceShapeLabel}</strong>
        </span>
      </header>

      <div className="bgc-layout">
        <figure className="bgc-media bgc-media--angles">
          <HairstyleAngleMedia
            faceShape={faceShape}
            name={hairstyle.name}
            variant="guide"
            media={hairstyle.media}
          />
          <figcaption>
            <span>Selected hairstyle</span>
            <strong>{hairstyle.name}</strong>
          </figcaption>
        </figure>

        <div className="bgc-content">
          <div className="bgc-title-row">
            <div>
              <span className="bgc-kicker">{category}</span>
              <h3>{hairstyle.name}</h3>
              <p className="bgc-description">{description}</p>
            </div>
            {hairstyle.compatibility && (
              <span className="bgc-compatibility">{hairstyle.compatibility}</span>
            )}
          </div>

          <div className="bgc-metrics">
            <div className="bgc-metric">
              <Ruler size={16} aria-hidden="true" />
              <span>Recommended face shape</span>
              <strong>{recommendedShapes}</strong>
            </div>
            <div className="bgc-metric">
              <Layers size={16} aria-hidden="true" />
              <span>Hair length</span>
              <strong>{hairLength}</strong>
            </div>
            <div className="bgc-metric">
              <Sparkles size={16} aria-hidden="true" />
              <span>Suitable hair types</span>
              <strong>{hairTypes}</strong>
            </div>
            <div className="bgc-metric">
              <Sparkles size={16} aria-hidden="true" />
              <span>Hair density</span>
              <strong>{density}</strong>
            </div>
            <div className="bgc-metric">
              <Clock size={16} aria-hidden="true" />
              <span>Maintenance level</span>
              <strong>{maintenance}</strong>
            </div>
            <div className="bgc-metric">
              <Clock size={16} aria-hidden="true" />
              <span>Trim cycle</span>
              <strong>{trimmingFrequency}</strong>
            </div>
          </div>

          <p className="bgc-texture-fit">
            <strong>Texture compatibility:</strong> {textureCompatibility}
          </p>

          <div className="bgc-section bgc-why">
            <h4>Why This Style Suits You</h4>
            <p>{whyItSuits}</p>
            <p className="bgc-advice">
              <strong>Barber note:</strong> {faceShapeAdvice}
            </p>
          </div>

          {lengthEntries.length > 0 && (
            <div className="bgc-section">
              <h4>Recommended Lengths</h4>
              <dl className="bgc-detail-grid">
                {lengthEntries.map(([key, value]) => (
                  <div className="bgc-detail" key={key}>
                    <dt>{LENGTH_LABELS[key] || key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="bgc-section">
            <div className="bgc-section-head">
              <h4>Barber Instructions</h4>
              <span>Show this section at the chair</span>
            </div>
            <dl className="bgc-instructions">
              {INSTRUCTION_FIELDS.map((field) => (
                <div
                  className={`bgc-instruction${
                    getInstructionWide(field.key) ? " bgc-instruction-wide" : ""
                  }`}
                  key={field.key}
                >
                  <dt>
                    {field.label}
                    <span>{field.hint}</span>
                  </dt>
                  <dd>{getInstruction(hairstyle, field.key)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="bgc-section bgc-care">
            <h4>Maintenance &amp; Styling</h4>
            <div className="bgc-care-grid bgc-care-grid-wide">
              <div className="bgc-care-card">
                <span>Upkeep</span>
                <p>{upkeep}</p>
              </div>
              <div className="bgc-care-card">
                <span>Trim cycle</span>
                <p>{trimmingFrequency}</p>
              </div>
              <div className="bgc-care-card">
                <span>Daily styling</span>
                <p>{stylingTips}</p>
              </div>
              <div className="bgc-care-card">
                <span>Products</span>
                <p>{products}</p>
              </div>
            </div>
          </div>

          <div className="bgc-actions">
            <button
              type="button"
              className="bgc-btn bgc-btn-primary"
              onClick={handleDownload}
              disabled={exportState === "preparing"}
            >
              <Download size={18} aria-hidden="true" />
              {exportState === "preparing"
                ? "Preparing guide..."
                : exportState === "error"
                  ? "Unable to open print window"
                  : "Download Barber Guide"}
            </button>
            {showSave && (
              <button
                type="button"
                className={`bgc-btn bgc-btn-secondary${saved ? " is-saved" : ""}`}
                onClick={onSave}
                aria-pressed={saved}
                title={
                  saved
                    ? "Remove this guide from My Guides"
                    : "Save this guide to My Guides"
                }
              >
                {saved ? (
                  <BookmarkCheck size={18} aria-hidden="true" />
                ) : (
                  <Bookmark size={18} aria-hidden="true" />
                )}
                {saved ? "Saved to My Guides" : "Save Guide"}
              </button>
            )}
          </div>

          <p className="bgc-note">
            This is general styling guidance. Your barber should adapt the final
            cut to your hair texture, density, hairline, and personal
            preferences.
          </p>
        </div>
      </div>
    </section>
  );
}
