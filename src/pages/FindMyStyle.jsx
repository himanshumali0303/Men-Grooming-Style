import { createFaceLandmarker } from "../utils/faceLandmarker.js";
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFavorites } from "../hooks/useFavorites.js";
import { classifyFaceShapeFromLandmarks } from "../utils/faceShapeClassifier.js";
import BarberGuideCard from "../components/BarberGuideCard.jsx";
import BeardGuideCard from "../components/BeardGuideCard.jsx";
import { beardRecommendations } from "../data/beardRecommendations.js";
import { hairstyleRecommendations } from "../data/hairstyleRecommendations.js";
import {
  Bookmark,
  Camera,
  Check,
  ClipboardList,
  Image as ImageIcon,
  ScanFace,
  Scissors,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import "../styles/FindMyStyle.css";

const faceShapes = [
  {
    id: "oval",
    name: "Oval",
    desc: "Balanced proportions",
    image: "/assets/Face%20Shape/OVAL.png",
  },
  {
    id: "round",
    name: "Round",
    desc: "Fuller cheeks",
    image: "/assets/Face%20Shape/ROUND.png",
  },
  {
    id: "square",
    name: "Square",
    desc: "Strong jawline",
    image: "/assets/Face%20Shape/SQUARE.png",
  },
  {
    id: "heart",
    name: "Heart",
    desc: "Wider forehead",
    image: "/assets/Face%20Shape/HEART.png",
  },
  {
    id: "diamond",
    name: "Diamond",
    desc: "Defined cheekbones",
    image: "/assets/Face%20Shape/DIAMOND.png",
  },
  {
    id: "oblong",
    name: "Oblong",
    desc: "Longer proportions",
    image: "/assets/Face%20Shape/OBLONG.png",
  },
];

const hairstyles = hairstyleRecommendations;

function FaceIcon({ shape }) {
  const [imageError, setImageError] = useState(false);

  const fallbackShapes = {
    oval: "M50 8 C25 8 20 29 23 51 C26 76 38 91 50 91 C62 91 74 76 77 51 C80 29 75 8 50 8Z",
    round:
      "M50 10 C25 10 13 29 13 50 C13 74 29 90 50 90 C71 90 87 74 87 50 C87 29 75 10 50 10Z",
    square:
      "M29 10 L71 10 C82 10 88 19 88 32 L84 68 C82 82 68 90 50 90 C32 90 18 82 16 68 L12 32 C12 19 18 10 29 10Z",
    heart:
      "M50 90 C39 77 15 55 15 33 C15 13 39 5 50 25 C61 5 85 13 85 33 C85 55 61 77 50 90Z",
    diamond:
      "M50 7 C65 7 82 28 84 47 C82 66 65 87 50 93 C35 87 18 66 16 47 C18 28 35 7 50 7Z",
    oblong:
      "M50 5 C27 5 25 29 27 51 C29 78 38 95 50 95 C62 95 71 78 73 51 C75 29 73 5 50 5Z",
  };

  return (
    <div className="face-shape-icon">
      {!imageError ? (
        <img
          src={shape.image}
          alt={`${shape.name} face shape`}
          className="face-shape-image"
          onError={() => setImageError(true)}
        />
      ) : (
        <svg
          viewBox="0 0 100 100"
          className="face-shape-image"
          role="img"
          aria-label={`${shape.name} face shape illustration`}
        >
          <path
            d={fallbackShapes[shape.id]}
            fill="#E8DDCA"
            stroke="#A9825B"
            strokeWidth="2.5"
          />
          <path
            d="M38 43 Q42 46 46 43 M54 43 Q58 46 62 43 M43 65 Q50 70 57 65"
            fill="none"
            stroke="#77766F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}

function classifyFaceShape(landmarks) {
  const shape = classifyFaceShapeFromLandmarks(landmarks);

  return typeof shape === "string" ? shape.toLowerCase() : null;
}

function formatProducts(value) {
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

function UploadPhotoControl({ onSelect }) {
  return (
    <button type="button" onClick={onSelect} className="step2-control-card">
      <span className="step2-control-icon">
        <ImageIcon size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <span className="step2-control-copy">
        <strong>Upload Photo</strong>
        <small>PNG, JPG, GIF up to 4MB</small>
      </span>
      <Upload size={16} aria-hidden="true" className="step2-control-arrow" />
    </button>
  );
}

function CameraControl({ onOpen, active }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={active}
      className="step2-control-card"
    >
      <span className="step2-control-icon">
        <Camera size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <span className="step2-control-copy">
        <strong>Open Camera</strong>
        <small>Capture a photo live</small>
      </span>
      <Camera size={16} aria-hidden="true" className="step2-control-arrow" />
    </button>
  );
}

function formatMaintenanceBadge(value) {
  const level = String(value || "")
    .trim()
    .split(/\s+/)[0]
    .toUpperCase();
  return level === "MEDIUM" ? "MID" : level;
}

function resolveStyleImageSrc(path) {
  if (!path) return "";
  return path.startsWith("/assets/")
    ? path.replace("/assets/", "/assest/")
    : path;
}

function StyleCardImage({ item }) {
  const [failed, setFailed] = useState(false);

  if (!item.imageUrl || failed) {
    return (
      <span className="style-card-image-fallback">
        Reference image unavailable
      </span>
    );
  }

  return (
    <img
      src={resolveStyleImageSrc(item.imageUrl)}
      alt={item.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function StyleCard({
  item,
  active = false,
  onSelect,
  variant = "grid",
  cardRef,
}) {
  const isBeard = item.type === "beard";
  const maintenanceLabel = isBeard
    ? item.maintenance
    : formatMaintenanceBadge(item.maintenance);

  return (
    <article
      ref={cardRef}
      data-style-card
      className={`style-card style-card--${variant}${active ? " is-active" : ""}`}
    >
      <div className="style-card-media">
        <StyleCardImage item={item} />
      </div>
      <div className="style-card-body">
        <div className="style-card-heading">
          <h4>{item.name}</h4>
          <span className="style-card-badge">{maintenanceLabel}</span>
        </div>
        <p className="style-card-desc">{item.compatibility}</p>
        {variant === "grid" ? (
          <button
            type="button"
            onClick={(event) => onSelect(item, event)}
            aria-pressed={active}
            className={`style-select-btn${active ? " is-selected" : ""}`}
          >
            {active
              ? isBeard
                ? "Selected Beard"
                : "Selected Style"
              : isBeard
                ? "Select Beard"
                : "Select Style"}
          </button>
        ) : (
          <span className="style-selected-label">
            <Check size={15} aria-hidden="true" />
            Selected style
          </span>
        )}
      </div>
    </article>
  );
}

function buildFavoritePayload(item, faceShape) {
  const faceShapeWhy =
    typeof item.faceShapeWhy === "object"
      ? item.faceShapeWhy?.[faceShape] || item.whyItSuits || ""
      : item.faceShapeWhy || item.whyItSuits || "";
  const faceShapeAdvice =
    typeof item.faceShapeAdvice === "object"
      ? item.faceShapeAdvice?.[faceShape] || ""
      : item.faceShapeAdvice || "";

  return {
    ...item,
    faceShape,
    savedFaceShapeWhy: faceShapeWhy,
    savedFaceShapeAdvice: faceShapeAdvice,
    savedAt: new Date().toISOString(),
  };
}

export default function FindMyStyle() {
  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const imgRef = useRef(null);
  const landmarkerRef = useRef(null);
  const hairStageRef = useRef(null);
  const beardStageRef = useRef(null);
  const flightRef = useRef(null);
  const [activeShape, setActiveShape] = useState("oval");
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [selectedHairstyle, setSelectedHairstyle] = useState(null);
  const [selectedBeard, setSelectedBeard] = useState(null);
  const [fileError, setFileError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [detectMsg, setDetectMsg] = useState("");
  const { toggle, isFavorite } = useFavorites();

  const applyFaceShape = (shape) => {
    const preserveHairstyle = (current) => {
      if (!current) return null;
      if (current.faceShapes.includes(shape)) return current;
      return (
        hairstyles.find(
          (style) =>
            style.name === current.name && style.faceShapes.includes(shape),
        ) || null
      );
    };
    const preserveBeard = (current) => {
      if (!current) return null;
      if (current.faceShapes.includes(shape)) return current;
      return (
        beardRecommendations.find(
          (beard) =>
            beard.name === current.name && beard.faceShapes.includes(shape),
        ) || null
      );
    };

    setActiveShape(shape);
    setSelectedHairstyle(preserveHairstyle);
    setSelectedBeard(preserveBeard);
    setSelected((current) => {
      if (!current) return null;
      if (current.faceShapes.includes(shape)) return current;

      const currentReplacement =
        current.type === "beard"
          ? preserveBeard(current)
          : hairstyles.find(
              (style) =>
                style.name === current.name && style.faceShapes.includes(shape),
            );
      if (currentReplacement) return currentReplacement;

      const beardReplacement = preserveBeard(selectedBeard);
      if (beardReplacement) return beardReplacement;

      return selectedHairstyle && selectedHairstyle.faceShapes.includes(shape)
        ? selectedHairstyle
        : null;
    });
  };

  useEffect(() => {
    let mounted = true;

    const initializeFaceLandmarker = async () => {
      try {
        setDetectMsg("Loading face detection model...");

        const detector = await createFaceLandmarker();

        if (!mounted) {
          detector.close();
          return;
        }

        landmarkerRef.current = detector;
        setDetectMsg("Face detection ready.");
      } catch (error) {
        console.error("Face detector initialization failed:", error);

        if (mounted) {
          setDetectMsg(
            "Model loading failed. Use manual face shape selection or retry.",
          );
        }
      }
    };

    initializeFaceLandmarker();

    return () => {
      mounted = false;

      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, []);

  const runDetection = async (imgEl) => {
    if (!landmarkerRef.current || !imgEl) {
      setDetectMsg("Face detection not ready. Try again or select manually.");
      return;
    }

    setDetecting(true);
    setDetectMsg("Analyzing image...");

    try {
      if (imgEl.complete === false) {
        await new Promise((resolve, reject) => {
          imgEl.onload = resolve;
          imgEl.onerror = reject;
        });
      }

      const result = landmarkerRef.current.detect(imgEl);
      const landmarks = result.faceLandmarks || [];

      if (landmarks.length === 0) {
        setDetectMsg("No face detected. Try another clear front-facing photo.");
        return;
      }

      if (landmarks.length > 1) {
        setDetectMsg(
          "Multiple faces detected. Please use a photo with one face.",
        );
        return;
      }

      const shape = classifyFaceShape(landmarks[0]);

      if (
        shape &&
        ["oval", "round", "square", "heart", "diamond", "oblong"].includes(
          shape,
        )
      ) {
        applyFaceShape(shape);
        setDetectMsg(
          `Detected face shape (estimate): ${
            shape.charAt(0).toUpperCase() + shape.slice(1)
          }`,
        );
      } else {
        setDetectMsg(
          "Face detected, but the shape estimate is uncertain. Please select manually.",
        );
      }
    } catch (error) {
      console.error("Face detection failed:", error);
      setDetectMsg(
        "Detection failed. Retry or select your face shape manually.",
      );
    } finally {
      setDetecting(false);
    }
  };

  const styles = useMemo(
    () => hairstyles.filter((style) => style.faceShapes.includes(activeShape)),
    [activeShape],
  );

  const beardMatches = useMemo(
    () =>
      beardRecommendations.filter((beard) =>
        beard.faceShapes.includes(activeShape),
      ),
    [activeShape],
  );

  const openFile = () => {
    setFileError("");
    if (cameraOpen) closeCamera();
    fileRef.current?.click();
  };
  const onFile = (e) => {
    setFileError("");
    setDetectMsg("Loading image...");
    const f = e.target.files?.[0];
    if (!f) return;
    const ok = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
      f.type,
    );
    if (!ok) {
      setFileError("Please upload a JPG, PNG, WebP, or GIF image.");
      setDetectMsg("");
      e.target.value = "";
      return;
    }
    if (f.size > 4 * 1024 * 1024) {
      setFileError("File too large. Please use an image under 4MB.");
      setDetectMsg("");
      e.target.value = "";
      return;
    }
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreviewError(false);
    setPreview(URL.createObjectURL(f));
    e.target.value = "";
    setTimeout(() => {
      if (imgRef.current) {
        if (imgRef.current.complete) {
          runDetection(imgRef.current);
        } else {
          imgRef.current.onload = () => runDetection(imgRef.current);
        }
      }
    }, 60);
  };
  const openCamera = async () => {
    setCameraError("");
    setDetectMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(
        "Camera access denied or unavailable. You can upload a photo instead.",
      );
    }
  };

  useEffect(() => {
    if (!cameraOpen || !streamRef.current || !videoRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    const playAttempt = video.play();
    if (playAttempt?.catch) {
      playAttempt.catch(() =>
        setCameraError("Camera preview could not start. Please try again."),
      );
    }
    return () => {
      if (video.srcObject === streamRef.current) video.srcObject = null;
    };
  }, [cameraOpen]);
  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
  };
  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setDetectMsg("Processing captured photo...");
        if (preview && preview.startsWith("blob:"))
          URL.revokeObjectURL(preview);
        const url = URL.createObjectURL(blob);
        setPreviewError(false);
        setPreview(url);
        closeCamera();
        setTimeout(() => {
          if (imgRef.current) {
            if (imgRef.current.complete) {
              runDetection(imgRef.current);
            } else {
              imgRef.current.onload = () => runDetection(imgRef.current);
            }
          }
        }, 60);
      },
      "image/jpeg",
      0.9,
    );
  };
  const clearPhoto = () => {
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview(null);
    setPreviewError(false);
    setFileError("");
    setDetectMsg("");
  };

  const selectStyle = (item, event) => {
    const card = event.currentTarget.closest("[data-style-card]");
    if (card) {
      flightRef.current = {
        type: item.type,
        rect: card.getBoundingClientRect(),
      };
    }
    setSelected(item);
    if (item.type === "beard") {
      setSelectedBeard(item);
    } else {
      setSelectedHairstyle(item);
    }
  };

  useLayoutEffect(() => {
    const flight = flightRef.current;
    if (!flight) return;

    const node =
      flight.type === "beard" ? beardStageRef.current : hairStageRef.current;
    flightRef.current = null;
    if (!node) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const scrollToStage = () => {
      requestAnimationFrame(() => {
        const target = node.closest(".selected-guide-block") || node;
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    };

    if (!reducedMotion && typeof node.animate === "function") {
      const last = node.getBoundingClientRect();
      const deltaX = flight.rect.left - last.left;
      const deltaY = flight.rect.top - last.top;
      const scaleX = flight.rect.width / last.width;
      const scaleY = flight.rect.height / last.height;
      const animation = node.animate(
        [
          {
            transform: `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`,
            transformOrigin: "top left",
          },
          { transform: "none", transformOrigin: "top left" },
        ],
        {
          duration: 640,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
      animation.onfinish = () => {
        animation.cancel();
        scrollToStage();
      };
    } else {
      scrollToStage();
    }
  }, [selectedHairstyle, selectedBeard]);

  const downloadGuide = () => {
    if (!selected) return;
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) {
      window.print();
      return;
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>FORME Stylist Guide - ${selected.name}</title><style>body{font-family:Inter,system-ui;margin:40px;color:#252622}h1{font-family:Manrope;font-size:28px;margin:0}h2{font-family:Manrope;font-size:18px;margin-top:24px}p{color:#77766F;line-height:1.7}.brand{letter-spacing:0.48em;text-transform:uppercase;font-size:12px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}.card{border:1px solid #E8DDCA;border-radius:12px;padding:16px}@media print{body{margin:20px}}</style></head><body><div class="brand">FORME</div><h1>${selected.name}</h1><p>Type: ${selected.type} • Compatibility: ${selected.compatibility} • Maintenance: ${selected.maintenance} • Face Shape: ${activeShape}</p><div class="grid"><div class="card"><h2>Cut & Taper Specifications</h2><p>${selected.cut}</p></div><div class="card"><h2>Sides & Back Blending Profiles</h2><p>${selected.blend}</p></div><div class="card"><h2>Styling Products & Upkeep Methods</h2><p>${formatProducts(selected.products)}</p><p>${selected.upkeep}</p></div></div><p style="margin-top:32px;font-size:12px;">Generated by StyleMyLook • ${new Date().toLocaleDateString()}</p></body></html>`;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  };
  const saveConfig = () => {
    if (!selected) return;
    try {
      toggle(buildFavoritePayload(selected, activeShape));
      const cfg = {
        faceShape: activeShape,
        styleId: selected.id,
        styleType: selected.type,
        styleName: selected.name,
        styleCategory: selected.category || "",
        styleImage: selected.imageUrl || null,
        ts: Date.now(),
      };
      localStorage.setItem("stylemylook-config", JSON.stringify(cfg));
    } catch {}
  };
  const saved = selected ? isFavorite(selected.id, selected.type) : false;
  const activeShapeLabel =
    faceShapes.find((shape) => shape.id === activeShape)?.name ||
    "Not detected yet";

  return (
    <main className="sml-dark min-h-screen">
      <section
        id="find-my-style"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <header className="mb-8 flex flex-col gap-3">
          <span
            className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]"
            style={{ fontFamily: "Manrope" }}
          >
            STYLEMYLOOK — PERSONAL GROOMING CONSULTATION
          </span>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl tracking-tight"
            style={{ fontFamily: "Manrope", fontWeight: 700 }}
          >
            Find My Style
          </h1>
          <p
            className="max-w-2xl text-base text-[#77766F]"
            style={{ fontFamily: "Inter" }}
          >
            Premium editorial grooming consultation — face shape, photo or
            camera, personalized styles, barber guide, save and print.
          </p>
        </header>
        <section className="how-it-works" aria-labelledby="how-it-works-title">
          <div className="how-it-works-head">
            <span className="how-it-works-eyebrow">Your Consultation</span>
            <h2 id="how-it-works-title">How It Works</h2>
            <p>
              Four simple steps from face shape to a shareable barber guide.
            </p>
          </div>
          <ol className="how-it-works-steps">
            {[
              {
                title: "Face Shape OR Photo",
                text: "Choose your shape manually or let a photo estimate it.",
                icon: ScanFace,
              },
              {
                title: "Choose Styles",
                text: "Browse hairstyles and beards matched to your shape.",
                icon: Scissors,
              },
              {
                title: "Barber Guide",
                text: "Review the full cut, lengths, and barber instructions.",
                icon: ClipboardList,
              },
              {
                title: "Save Guide",
                text: "Keep your guide in My Guides or download it for later.",
                icon: Bookmark,
              },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <li className="how-step" key={step.title}>
                  <div className="how-step-top">
                    <span className="how-step-icon">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="how-step-number">Step {idx + 1}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-xl sm:text-2xl"
              style={{ fontFamily: "Manrope", fontWeight: 700 }}
            >
              Step 1 — Face Geometry Selection
            </h2>

            <span
              className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]"
              style={{ fontFamily: "Manrope" }}
            >
              Default: Oval
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {faceShapes.map((shape) => {
              const active = activeShape === shape.id;

              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => applyFaceShape(shape.id)}
                  aria-pressed={active}
                  className={`face-shape-card ${active ? "active" : ""}`}
                >
                  <div className="face-shape-icon">
                    <FaceIcon shape={shape} />
                  </div>

                  <div className="face-shape-info">
                    <p
                      className="text-sm"
                      style={{ fontFamily: "Manrope", fontWeight: 600 }}
                    >
                      {shape.name}
                    </p>

                    <p
                      className="text-xs text-[#77766F]"
                      style={{ fontFamily: "Inter" }}
                    >
                      {shape.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="step2-panel mb-8 rounded-2xl border border-[#E8DDCA] bg-[#EEE9DF]/60 p-4 sm:p-6">
          <div className="step2-grid">
            <div className="step2-controls">
              <div className="step2-controls-head">
                <h2 className="step2-title">Upload or Capture Your Photo</h2>
                <p className="step2-shape-label">
                  <span>Face Shape:</span> <strong>{activeShapeLabel}</strong>
                </p>
              </div>

              <div className="step2-control-row">
                <UploadPhotoControl onSelect={openFile} />
                <CameraControl onOpen={openCamera} active={cameraOpen} />
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={onFile}
              />

              <div className="step2-feedback" aria-live="polite">
                {fileError && (
                  <p className="step2-feedback-error" role="alert">
                    {fileError}
                  </p>
                )}
                {cameraError && (
                  <p className="step2-feedback-error" role="alert">
                    {cameraError}
                  </p>
                )}
                {(detecting || detectMsg) && (
                  <p
                    className={`step2-feedback-status ${detecting ? "is-detecting" : ""}`}
                    role="status"
                  >
                    <span className="step2-status-dot" aria-hidden="true" />
                    {detecting ? "Detecting face..." : detectMsg}
                  </p>
                )}
              </div>

              <p className="step2-privacy">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>
                  Photos processed locally. No uploads to external services.
                </span>
              </p>
            </div>

            <div className="step2-preview-column">
              <div
                className={`step2-preview ${
                  cameraOpen || preview
                    ? "step2-preview--media"
                    : "step2-preview--empty"
                }`}
              >
                {cameraOpen ? (
                  <div className="step2-camera-view">
                    <video
                      ref={videoRef}
                      playsInline
                      autoPlay
                      muted
                      className="step2-camera-video"
                    />
                    <div className="step2-camera-topline">
                      <span className="step2-live-badge">
                        <span className="step2-live-dot" aria-hidden="true" />
                        Camera live
                      </span>
                    </div>
                    <div className="step2-camera-actions">
                      <button
                        type="button"
                        onClick={capture}
                        className="step2-btn step2-btn-primary"
                      >
                        <Camera size={16} aria-hidden="true" />
                        <span>Capture Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={closeCamera}
                        className="step2-btn step2-btn-ghost"
                      >
                        <X size={16} aria-hidden="true" />
                        <span>Close Camera</span>
                      </button>
                    </div>
                  </div>
                ) : preview ? (
                  <div className="step2-preview-media">
                    {previewError ? (
                      <div className="step2-preview-error">
                        <span className="step2-icon-tile">
                          <ImageIcon
                            size={25}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </span>
                        <h3>Image unavailable</h3>
                        <p>
                          We could not load this image. Use Change Photo to
                          choose another file.
                        </p>
                      </div>
                    ) : (
                      <img
                        ref={imgRef}
                        src={preview}
                        alt="Profile preview"
                        className="step2-preview-image"
                        onLoad={() => setPreviewError(false)}
                        onError={() => setPreviewError(true)}
                      />
                    )}
                  </div>
                ) : (
                  <div className="step2-empty-state">
                    <span className="step2-empty-icon">
                      <ImageIcon
                        size={30}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <strong>No photo selected</strong>
                    <p>Upload a photo or open your camera to see it here.</p>
                  </div>
                )}
              </div>

              <div className="step2-photo-actions">
                <button
                  type="button"
                  onClick={openFile}
                  disabled={!preview || cameraOpen}
                  className="step2-btn step2-btn-ghost"
                >
                  <Upload size={16} aria-hidden="true" />
                  <span>Change Photo</span>
                </button>
                <button
                  type="button"
                  onClick={clearPhoto}
                  disabled={!preview || cameraOpen}
                  className="step2-btn step2-btn-ghost step2-btn-danger"
                >
                  <X size={16} aria-hidden="true" />
                  <span>Remove Photo</span>
                </button>
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} hidden />
        </section>

        <section className="mb-8">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span
                className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]"
                style={{ fontFamily: "Manrope" }}
              >
                STEP 3
              </span>
              <h2
                className="mt-1 text-xl sm:text-2xl"
                style={{ fontFamily: "Manrope", fontWeight: 700 }}
              >
                Personalized Recommendations
              </h2>
              <p
                className="text-sm text-[#77766F]"
                style={{ fontFamily: "Inter" }}
              >
                {detectMsg && detectMsg.includes("Detected")
                  ? "Recommendations based on detected face shape."
                  : "Hairstyles and beards filtered by your active face shape."}
              </p>
            </div>
            <span
              className="text-[10px] tracking-[0.14em] uppercase text-[#A9825B]"
              style={{ fontFamily: "Manrope" }}
            >
              Active Face Shape: {activeShape}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="min-w-0">
              <h3
                className="mb-3 text-lg"
                style={{ fontFamily: "Manrope", fontWeight: 700 }}
              >
                Recommend Hairstyle
              </h3>
              <div className="style-grid">
                {styles
                  .filter((s) => s.type === "hairstyle")
                  .filter((item) => item.id !== selectedHairstyle?.id)
                  .map((item) => (
                    <StyleCard
                      key={item.id}
                      item={item}
                      active={selectedHairstyle?.id === item.id}
                      onSelect={selectStyle}
                    />
                  ))}
                {styles.filter((s) => s.type === "hairstyle").length === 0 && (
                  <p className="style-empty">
                    No hairstyle matches for this face shape.
                  </p>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <h3
                className="mb-3 text-lg"
                style={{ fontFamily: "Manrope", fontWeight: 700 }}
              >
                Recommend Beard
              </h3>
              <div className="style-grid">
                {beardMatches
                  .filter((item) => item.id !== selectedBeard?.id)
                  .map((item) => (
                    <StyleCard
                      key={item.id}
                      item={item}
                      active={selectedBeard?.id === item.id}
                      onSelect={selectStyle}
                    />
                  ))}
                {beardMatches.length === 0 && (
                  <p className="style-empty">
                    No beard matches for this face shape.
                  </p>
                )}
              </div>
            </div>
          </div>

          {selectedHairstyle && (
            <div className="selected-guide-block">
              <StyleCard
                item={selectedHairstyle}
                active
                variant="selected"
                cardRef={hairStageRef}
              />
              <BarberGuideCard
                hairstyle={selectedHairstyle}
                faceShape={activeShape}
                saved={isFavorite(selectedHairstyle.id, selectedHairstyle.type)}
                onSave={() =>
                  toggle(buildFavoritePayload(selectedHairstyle, activeShape))
                }
              />
            </div>
          )}

          {selectedBeard && (
            <div className="selected-guide-block">
              <StyleCard
                item={selectedBeard}
                active
                variant="selected"
                cardRef={beardStageRef}
              />
              <BeardGuideCard
                beard={selectedBeard}
                faceShape={activeShape}
                saved={isFavorite(selectedBeard.id, selectedBeard.type)}
                onSave={() =>
                  toggle(buildFavoritePayload(selectedBeard, activeShape))
                }
              />
            </div>
          )}
        </section>

        {/* {selected ? (
          <section className="mb-8 rounded-2xl border border-[#E8DDCA] bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span
                  className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]"
                  style={{ fontFamily: "Manrope" }}
                >
                  STEP 4 — BARBER GUIDE CANVAS
                </span>
                <h2
                  className="mt-1 text-xl sm:text-2xl"
                  style={{ fontFamily: "Manrope", fontWeight: 700 }}
                >
                  Your Barber Guide
                </h2>
                <p
                  className="text-sm text-[#77766F]"
                  style={{ fontFamily: "Inter" }}
                >
                  {selected.name} • Face Shape: {activeShape} •{" "}
                  {selected.maintenance}
                </p>
              </div>
              {selected.imageUrl && (
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-16 w-16 rounded-xl border border-[#E8DDCA] object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3
                  className="mb-2 text-sm"
                  style={{ fontFamily: "Manrope", fontWeight: 700 }}
                >
                  {selected.type === "beard"
                    ? "Beard Length & Shape"
                    : "Cut & Taper Specifications"}
                </h3>
                <p
                  className="text-sm text-[#77766F]"
                  style={{ fontFamily: "Inter" }}
                >
                  {selected.cut}
                </p>
              </div>
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3
                  className="mb-2 text-sm"
                  style={{ fontFamily: "Manrope", fontWeight: 700 }}
                >
                  {selected.type === "beard"
                    ? "Cheek, Neckline & Blending"
                    : "Sides & Back Blending Profiles"}
                </h3>
                <p
                  className="text-sm text-[#77766F]"
                  style={{ fontFamily: "Inter" }}
                >
                  {selected.blend}
                </p>
              </div>
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3
                  className="mb-2 text-sm"
                  style={{ fontFamily: "Manrope", fontWeight: 700 }}
                >
                  {selected.type === "beard"
                    ? "Beard Care & Upkeep"
                    : "Styling Products & Upkeep Methods"}
                </h3>
                <p
                  className="text-sm text-[#77766F]"
                  style={{ fontFamily: "Inter" }}
                >
                  {formatProducts(selected.products)}
                </p>
                <p
                  className="mt-2 text-sm text-[#77766F]"
                  style={{ fontFamily: "Inter" }}
                >
                  {selected.upkeep}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={downloadGuide}
                className="rounded-xl bg-[#A9825B] px-4 py-3 text-white"
                style={{ fontFamily: "Manrope", fontWeight: 600 }}
              >
                Download Stylist Guide (PDF)
              </button>
              <button
                onClick={saveConfig}
                className="rounded-xl border border-[#252622] px-4 py-3"
                style={{ fontFamily: "Manrope", fontWeight: 600 }}
              >
                {saved ? "Saved to My Guides" : "Save Selected Configuration"}
              </button>
            </div>
            <p
              className="mt-3 text-xs text-[#77766F]"
              style={{ fontFamily: "Inter" }}
            >
              Print dialog will open for PDF export. Navigation and controls are
              excluded in print.
            </p>
          </section>
        ) : (
          <section className="mb-8 rounded-2xl border border-dashed border-[#E8DDCA] bg-white/70 p-6 text-center">
            <p
              className="text-sm text-[#77766F]"
              style={{ fontFamily: "Inter" }}
            >
              Select a style from the discovery grid to reveal the barber guide.
            </p>
          </section>
        )} */}
      </section>
    </main>
  );
}
