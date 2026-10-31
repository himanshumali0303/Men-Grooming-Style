import React, { useEffect, useState } from "react";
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
import "../styles/barber-guide-card.css";
import "../styles/beard-guide-card.css";

const FACE_SHAPE_LABELS = {
  oval: "Oval",
  round: "Round",
  square: "Square",
  heart: "Heart",
  diamond: "Diamond",
  oblong: "Oblong",
};

const INSTRUCTION_FIELDS = [
  { key: "overallLength", label: "Overall length", hint: "Bulk & silhouette" },
  { key: "cheekLine", label: "Cheek line", hint: "Upper edge placement" },
  { key: "neckline", label: "Neckline", hint: "Clean-up position" },
  { key: "sideburns", label: "Sideburns", hint: "Haircut connection" },
  { key: "jawline", label: "Jawline", hint: "Lower edge shape" },
  { key: "chin", label: "Chin", hint: "Length & point" },
  { key: "moustache", label: "Moustache", hint: "Lip line & ends" },
  { key: "fade", label: "Fade / taper", hint: "Blend height" },
  { key: "blending", label: "Blending", hint: "Transitions & symmetry" },
  { key: "finalDetailing", label: "Final detailing", hint: "Symmetry & finish" },
];

const LENGTH_LABELS = {
  overall: "Overall",
  cheek: "Cheek",
  sideburns: "Sideburns",
  jawline: "Jawline",
  chin: "Chin",
  moustache: "Moustache",
  outline: "Outline",
};

function resolveImageSrc(path) {
  if (!path) return "";
  return path.startsWith("/assets/")
    ? path.replace("/assets/", "/assest/")
    : path;
}

function absoluteImageUrl(path) {
  const src = resolveImageSrc(path);
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  const base = typeof window !== "undefined" ? window.location.origin : "";
  return encodeURI(`${base}${src.startsWith("/") ? "" : "/"}${src}`);
}

function formatList(value, fallback = "Not specified") {
  if (Array.isArray(value) && value.length > 0) return value.join(", ");
  if (typeof value === "string" && value.trim()) return value;
  return fallback;
}

function formatParagraph(value, fallback = "Not specified") {
  if (Array.isArray(value) && value.length > 0) return value.join(" ");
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

function getInstruction(beard, key) {
  const value = beard.barberInstructions?.[key];
  if (value && String(value).trim()) return value;
  return "Ask your barber to adapt this area to your growth pattern and preferences.";
}

function getRecommendedFaceShapes(beard) {
  if (!Array.isArray(beard.faceShapes) || beard.faceShapes.length === 0) {
    return "Ask your barber";
  }
  return beard.faceShapes
    .map((shape) => FACE_SHAPE_LABELS[shape] || shape)
    .join(", ");
}

function getFaceShapeWhy(beard, faceShape) {
  const why = beard.faceShapeWhy?.[faceShape];
  if (why) return why;
  return (
    beard.whyItSuits ||
    "Your barber can confirm how this beard shape works with your growth pattern."
  );
}

function getFaceShapeAdvice(beard) {
  return (
    beard.faceShapeAdvice ||
    "Ask your barber to adapt the shape to your growth pattern, density, and skin."
  );
}

function getLengthEntries(beard) {
  const lengths = beard.recommendedLengths;
  if (!lengths || typeof lengths !== "object") return [];
  return Object.entries(lengths).filter(([, value]) => Boolean(value));
}

function buildGuideHtml(beard, faceShape) {
  const name = escapeHtml(beard.name);
  const faceShapeLabel = escapeHtml(
    FACE_SHAPE_LABELS[faceShape] || faceShape || "Not specified",
  );
  const recommendedShapes = escapeHtml(getRecommendedFaceShapes(beard));
  const beardTypes = escapeHtml(formatList(beard.beardTypes));
  const beardLength = escapeHtml(beard.beardLength || "Not specified");
  const density = escapeHtml(beard.beardDensity || "Not specified");
  const maintenance = escapeHtml(beard.maintenance || "Not specified");
  const trimmingFrequency = escapeHtml(
    beard.trimmingFrequency || beard.upkeep || "Ask your barber",
  );
  const category = escapeHtml(beard.category || "Beard style");
  const description = escapeHtml(
    beard.description ||
      "A beard shape selected for your face shape and natural growth.",
  );
  const cheekCoverage = escapeHtml(beard.cheekCoverage || "Ask your barber");
  const whyItSuits = escapeHtml(getFaceShapeWhy(beard, faceShape));
  const faceShapeAdvice = escapeHtml(getFaceShapeAdvice(beard));
  const growthNote = escapeHtml(
    beard.growthNote ||
      "Check that your growth density can support this outline; if not, ask your barber for a lower-maintenance alternative.",
  );
  const upkeep = escapeHtml(
    beard.upkeep || beard.trimmingFrequency || "Ask your barber for a timeframe.",
  );
  const dailyCare = escapeHtml(
    formatParagraph(
      beard.groomingTips,
      "Cleanse, oil, and comb the beard regularly to keep the shape tidy.",
    ),
  );
  const products = escapeHtml(
    formatList(beard.products, "Ask your barber for a suitable product."),
  );
  const imageUrl = absoluteImageUrl(beard.imageUrl);

  const instructionRows = INSTRUCTION_FIELDS.map(
    (field) => `<tr>
      <th>${escapeHtml(field.label)}</th>
      <td>${escapeHtml(getInstruction(beard, field.key))}</td>
    </tr>`,
  ).join("");

  const lengthRows = getLengthEntries(beard)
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
  <title>StyleMyLook Beard Guide - ${name}</title>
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
    .hero {
      display: grid;
      grid-template-columns: 210px minmax(0, 1fr);
      gap: 24px;
      margin-top: 24px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .hero img {
      width: 100%;
      height: 260px;
      object-fit: cover;
      border: 1px solid #e5ddd0;
      border-radius: 12px;
      display: block;
    }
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
      .hero img { height: 240px; }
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

    <h1 class="report-title">Beard Recommendation Guide</h1>
    <p class="report-subtitle">Prepared for your consultation. Show this page to your barber.</p>

    <div class="hero">
      ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="${name} beard reference">` : ""}
      <div>
        <h2>${name}</h2>
        <p class="lede"><strong>${category}</strong> · ${description}</p>
        <div class="facts">
          <div class="fact"><span class="fact-label">Face shape</span><span class="fact-value">${faceShapeLabel}</span></div>
          <div class="fact"><span class="fact-label">Recommended for</span><span class="fact-value">${recommendedShapes}</span></div>
          <div class="fact"><span class="fact-label">Beard length</span><span class="fact-value">${beardLength}</span></div>
          <div class="fact"><span class="fact-label">Beard types</span><span class="fact-value">${beardTypes}</span></div>
          <div class="fact"><span class="fact-label">Density</span><span class="fact-value">${density}</span></div>
          <div class="fact"><span class="fact-label">Cheek coverage</span><span class="fact-value">${cheekCoverage}</span></div>
          <div class="fact"><span class="fact-label">Maintenance</span><span class="fact-value">${maintenance}</span></div>
          <div class="fact"><span class="fact-label">Trim cycle</span><span class="fact-value">${trimmingFrequency}</span></div>
        </div>
      </div>
    </div>

    <div class="section">
      <h3>Why This Beard Suits You</h3>
      <div class="why"><p>${whyItSuits}</p></div>
      <p class="advice"><strong>Barber note:</strong> ${faceShapeAdvice}</p>
    </div>

    <div class="section">
      <h3>Growth &amp; Density Check</h3>
      <p>${growthNote}</p>
    </div>

    <div class="section">
      <h3>Recommended Lengths</h3>
      <table><tbody>${lengthRows}</tbody></table>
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
        <div class="care-card"><span>Daily care</span><p>${dailyCare}</p></div>
        <div class="care-card"><span>Products</span><p>${products}</p></div>
      </div>
    </div>

    <div class="footer">
      This guide offers general beard styling suggestions. Your barber should adapt the final shape to your growth pattern, density, skin, and personal preferences.
      <br>Generated by StyleMyLook.
    </div>
  </div>
</body>
</html>`;
}

function printGuide(html) {
  const preview = window.open("", "_blank", "width=920,height=760");
  if (preview) {
    preview.document.open();
    preview.document.write(html);
    preview.document.close();
    preview.focus();
    window.setTimeout(() => {
      preview.print();
    }, 350);
    return true;
  }

  try {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    document.body.appendChild(frame);
    const frameWindow = frame.contentWindow;
    if (!frameWindow) {
      frame.remove();
      return false;
    }
    frameWindow.document.open();
    frameWindow.document.write(html);
    frameWindow.document.close();
    window.setTimeout(() => {
      frameWindow.focus();
      frameWindow.print();
      window.setTimeout(() => frame.remove(), 1000);
    }, 300);
    return true;
  } catch {
    return false;
  }
}

export default function BeardGuideCard({
  beard,
  faceShape,
  saved = false,
  onSave,
  showSave = true,
}) {
  const [imageSrc, setImageSrc] = useState(() =>
    resolveImageSrc(beard.imageUrl),
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [exportState, setExportState] = useState("idle");

  useEffect(() => {
    setImageSrc(resolveImageSrc(beard.imageUrl));
    setImageFailed(false);
    setExportState("idle");
  }, [beard.id, beard.imageUrl]);

  const faceShapeLabel =
    FACE_SHAPE_LABELS[faceShape] || faceShape || "Not specified";
  const recommendedShapes = getRecommendedFaceShapes(beard);
  const beardTypes = formatList(beard.beardTypes);
  const beardLength = beard.beardLength || "Not specified";
  const density = beard.beardDensity || "Not specified";
  const maintenance = beard.maintenance || "Not specified";
  const trimmingFrequency =
    beard.trimmingFrequency || beard.upkeep || "Ask your barber";
  const category = beard.category || "Beard style";
  const description =
    beard.description ||
    "A beard shape selected for your face shape and natural growth.";
  const cheekCoverage = beard.cheekCoverage || "Ask your barber";
  const whyItSuits = getFaceShapeWhy(beard, faceShape);
  const faceShapeAdvice = getFaceShapeAdvice(beard);
  const growthNote =
    beard.growthNote ||
    "Check that your growth density can support this outline; if not, ask your barber for a lower-maintenance alternative.";
  const lengthEntries = getLengthEntries(beard);
  const upkeep =
    beard.upkeep ||
    beard.trimmingFrequency ||
    "Ask your barber for a timeframe.";
  const dailyCare = formatParagraph(
    beard.groomingTips,
    "Cleanse, oil, and comb the beard regularly to keep the shape tidy.",
  );
  const products = formatList(
    beard.products,
    "Ask your barber for a suitable product.",
  );

  const handleDownload = () => {
    if (exportState === "preparing") return;
    setExportState("preparing");
    const html = buildGuideHtml(beard, faceShape);
    const opened = printGuide(html);
    setExportState(opened ? "idle" : "error");
    if (!opened) {
      window.setTimeout(() => setExportState("idle"), 4000);
    }
  };

  return (
    <section
      className="barber-guide-card beard-guide-card"
      aria-labelledby="beard-guide-card-title"
    >
      <header className="bgc-header">
        <div>
          <span className="bgc-eyebrow">
            <Scissors size={14} aria-hidden="true" />
            Beard Recommendation Guide
          </span>
          <h2 id="beard-guide-card-title">Your selected beard, explained.</h2>
          <p>
            Review the shape, the reason it works, and the details to show your
            barber. Everything updates with your selected beard.
          </p>
        </div>
        <span className="bgc-face-badge">
          <span>Face shape</span>
          <strong>{faceShapeLabel}</strong>
        </span>
      </header>

      <div className="bgc-layout">
        <figure className="bgc-media">
          {!imageSrc || imageFailed ? (
            <div
              className="bgc-media-fallback"
              role="img"
              aria-label={`${beard.name} reference image unavailable`}
            >
              <Scissors size={34} aria-hidden="true" />
              <span>Reference image unavailable</span>
            </div>
          ) : (
            <img
              src={imageSrc}
              alt={`${beard.name} beard reference`}
              loading="lazy"
              onError={() => {
                if (imageSrc !== beard.imageUrl) {
                  setImageSrc(beard.imageUrl);
                } else {
                  setImageFailed(true);
                }
              }}
            />
          )}
          <figcaption>
            <span>Selected beard</span>
            <strong>{beard.name}</strong>
          </figcaption>
        </figure>

        <div className="bgc-content">
          <div className="bgc-title-row">
            <div>
              <span className="bgc-kicker">{category}</span>
              <h3>{beard.name}</h3>
              <p className="bgc-description">{description}</p>
            </div>
            {beard.compatibility && (
              <span className="bgc-compatibility">{beard.compatibility}</span>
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
              <span>Beard length</span>
              <strong>{beardLength}</strong>
            </div>
            <div className="bgc-metric">
              <Sparkles size={16} aria-hidden="true" />
              <span>Suitable beard types</span>
              <strong>{beardTypes}</strong>
            </div>
            <div className="bgc-metric">
              <Sparkles size={16} aria-hidden="true" />
              <span>Density</span>
              <strong>{density}</strong>
            </div>
            <div className="bgc-metric">
              <Sparkles size={16} aria-hidden="true" />
              <span>Cheek coverage</span>
              <strong>{cheekCoverage}</strong>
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

          <div className="bgc-section bgc-why">
            <h4>Why This Beard Suits You</h4>
            <p>{whyItSuits}</p>
            <p className="bgc-advice">
              <strong>Barber note:</strong> {faceShapeAdvice}
            </p>
          </div>

          <div className="bgc-section">
            <h4>Growth &amp; Density Check</h4>
            <p className="bgc-growth">{growthNote}</p>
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
                    field.key === "finalDetailing" ? " bgc-instruction-wide" : ""
                  }`}
                  key={field.key}
                >
                  <dt>
                    {field.label}
                    <span>{field.hint}</span>
                  </dt>
                  <dd>{getInstruction(beard, field.key)}</dd>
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
                <span>Daily care</span>
                <p>{dailyCare}</p>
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
                  : "Download Beard Guide"}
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
            This is general beard guidance. Your barber should adapt the final
            shape to your growth pattern, density, skin, and personal
            preferences.
          </p>
        </div>
      </div>
    </section>
  );
}
