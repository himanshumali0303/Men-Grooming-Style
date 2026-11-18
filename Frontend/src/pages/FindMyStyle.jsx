import { createFaceLandmarker } from "../utils/faceLandmarker.js";
import React, { useEffect, useRef, useState } from "react";
import { useFavorites } from "../hooks/useFavorites.js";
import { classifyFaceShapeFromLandmarks } from "../utils/faceShapeClassifier.js";
import AccessBadge from "../components/AccessBadge.jsx";
import BarberGuideCard from "../components/BarberGuideCard.jsx";
import BeardGuideCard from "../components/BeardGuideCard.jsx";
import BeardAngleMedia from "../components/BeardAngleMedia.jsx";
import HairstyleAngleMedia from "../components/HairstyleAngleMedia.jsx";
import BrandLoader from "../components/BrandLoader.jsx";
import ConsultationHero from "../components/ConsultationHero.jsx";
import LockedGuidePanel from "../components/LockedGuidePanel.jsx";
import Seo from "../components/Seo.jsx";
import { ErrorState, LoadingState } from "../components/AsyncState.jsx";
import { detectFaceShape } from "../lib/api.js";
import useFaceShapes from "../hooks/useFaceShapes.js";
import useRecommendations from "../hooks/useRecommendations.js";
import useStyleDetail from "../hooks/useStyleDetail.js";
import { formatMaintenanceBadge } from "../utils/catalog.js";
import {
  Bookmark,
  Camera,
  ClipboardList,
  Image as ImageIcon,
  ScanFace,
  Scissors,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import "../styles/FindMyStyle.css";
import "../styles/consultation-hero.css";

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "StyleMyLook",
      description:
        "Men's hairstyle and beard recommendations shaped around face shape, hair texture, and barber-ready detail.",
    },
    {
      "@type": "WebApplication",
      name: "StyleMyLook",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      description:
        "A browser-based men's grooming consultation with face-shape guidance, hairstyle and beard recommendations, and printable barber guides.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

const FACE_SHAPE_SHORT_COPY = {
  oval: "Balanced proportions",
  round: "Fuller cheeks",
  square: "Strong jawline",
  heart: "Wider forehead or jaw",
  diamond: "Defined cheekbones",
  oblong: "Longer proportions",
  triangle: "Wider jawline",
};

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
    triangle:
      "M37 9 C41 7 59 7 63 9 L86 82 C66 94 34 94 14 82 Z",
  };

  return shape.image && !imageError ? (
    <img
      src={shape.image}
      alt={`${shape.name} face shape`}
      className="face-shape-image"
      width="160"
      height="160"
      loading="eager"
      decoding="async"
      fetchPriority="high"
      onError={() => setImageError(true)}
    />
  ) : (
    <svg
      viewBox="0 0 100 100"
      className="face-shape-image"
      width="160"
      height="160"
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

function StyleCard({ item, active = false, faceShape, onSelect }) {
  const isBeard = item.type === "beard";
  const maintenanceLabel = formatMaintenanceBadge(item.maintenance);

  return (
    <article
      data-style-card
      className={`style-card${active ? " is-active" : ""}`}
    >
      <div
        className={`style-card-media${
          isBeard
            ? " style-card-media--beard"
            : " style-card-media--hairstyle"
        }`}
      >
        {isBeard ? (
          <BeardAngleMedia
            faceShape={faceShape}
            name={item.name}
            variant="card"
            media={item.media}
          />
        ) : (
          <HairstyleAngleMedia
            faceShape={faceShape}
            name={item.name}
            variant="card"
            media={item.media}
          />
        )}
      </div>
      <div className="style-card-body">
        <div className="style-card-heading">
          <h4>{item.name}</h4>
          <span className="style-card-badge">{maintenanceLabel}</span>
        </div>
        <AccessBadge access={item.access} compact />
        <button
          type="button"
          onClick={() => onSelect(item)}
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
  const hairGuideRef = useRef(null);
  const beardGuideRef = useRef(null);
  const pendingGuideRef = useRef(null);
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
  const {
    faceShapes,
    loading: shapesLoading,
    error: shapesError,
    reload: reloadShapes,
  } = useFaceShapes();
  const activeShapeMeta = faceShapes.find((shape) => shape.id === activeShape);
  const recommendationShape =
    activeShapeMeta?.recommendationSupported === false ? null : activeShape;
  const recommendations = useRecommendations(recommendationShape);
  const styles = recommendations.hairstyles;
  const beardMatches = recommendations.beards;
  const hairstyleDetail = useStyleDetail(
    "hairstyle",
    selectedHairstyle?.slug,
    activeShape,
  );
  const beardDetail = useStyleDetail("beard", selectedBeard?.slug, activeShape);

  const applyFaceShape = (shape) => {
    const selectedShape = faceShapes.find((item) => item.id === shape);
    if (selectedShape?.recommendationSupported === false) return;

    const keepSupported = (current) =>
      current?.faceShapes?.includes(shape) ? current : null;

    setActiveShape(shape);
    setSelectedHairstyle(keepSupported);
    setSelectedBeard(keepSupported);
    setSelected(keepSupported);
  };

  useEffect(() => {
    if (faceShapes.length === 0) return;
    const currentShape = faceShapes.find((shape) => shape.id === activeShape);
    if (!currentShape || currentShape.recommendationSupported) return;

    const firstSupported = faceShapes.find(
      (shape) => shape.recommendationSupported,
    );
    if (firstSupported) setActiveShape(firstSupported.id);
  }, [faceShapes, activeShape]);

  useEffect(() => {
    if (typeof window === "undefined" || faceShapes.length === 0) return;
    faceShapes.forEach((shape) => {
      if (!shape.image) return;
      const image = new window.Image();
      image.decoding = "async";
      image.src = shape.image;
    });
  }, [faceShapes]);

  useEffect(() => {
    if (!recommendations.data || recommendations.data.faceShape !== activeShape) {
      return;
    }

    setSelectedHairstyle((current) => {
      if (!current) return null;
      return (
        styles.find((style) => style.name === current.name) || null
      );
    });
    setSelectedBeard((current) => {
      if (!current) return null;
      return (
        beardMatches.find((beard) => beard.name === current.name) || null
      );
    });
    setSelected((current) => {
      if (!current) return null;
      const matches = current.type === "beard" ? beardMatches : styles;
      return matches.find((item) => item.name === current.name) || null;
    });
  }, [recommendations.data, activeShape, styles, beardMatches]);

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

  const acceptDetectedShape = (shape) => {
    if (
      !shape ||
      !["oval", "round", "square", "heart", "diamond", "oblong"].includes(shape)
    ) {
      return false;
    }

    applyFaceShape(shape);
    setDetectMsg(
      `Detected face shape (estimate): ${
        shape.charAt(0).toUpperCase() + shape.slice(1)
      }`,
    );
    return true;
  };

  const runServerDetection = async (sourceFile) => {
    if (!sourceFile) return false;

    try {
      const result = await detectFaceShape(sourceFile);
      return acceptDetectedShape(result?.faceShape);
    } catch (error) {
      console.error("Server face detection failed:", error);
      return false;
    }
  };

  const runDetection = async (imgEl, sourceFile = null) => {
    if (!landmarkerRef.current || !imgEl) {
      if (await runServerDetection(sourceFile)) return;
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

      if (!acceptDetectedShape(classifyFaceShape(landmarks[0]))) {
        setDetectMsg(
          "Face detected, but the shape estimate is uncertain. Please select manually.",
        );
      }
    } catch (error) {
      console.error("Face detection failed:", error);
      if (await runServerDetection(sourceFile)) return;
      setDetectMsg(
        "Detection failed. Retry or select your face shape manually.",
      );
    } finally {
      setDetecting(false);
    }
  };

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
          runDetection(imgRef.current, f);
        } else {
          imgRef.current.onload = () => runDetection(imgRef.current, f);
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
        const capturedFile = new File([blob], "camera-capture.jpg", {
          type: "image/jpeg",
        });
        setPreviewError(false);
        setPreview(url);
        closeCamera();
        setTimeout(() => {
          if (imgRef.current) {
            if (imgRef.current.complete) {
              runDetection(imgRef.current, capturedFile);
            } else {
              imgRef.current.onload = () =>
                runDetection(imgRef.current, capturedFile);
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

  const selectStyle = (item) => {
    pendingGuideRef.current = item.type;
    setSelected(item);
    if (item.type === "beard") {
      setSelectedBeard(item);
    } else {
      setSelectedHairstyle(item);
    }
  };

  useEffect(() => {
    const type = pendingGuideRef.current;
    if (!type) return;

    const node = type === "beard" ? beardGuideRef.current : hairGuideRef.current;
    if (!node) return;

    pendingGuideRef.current = null;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    requestAnimationFrame(() => {
      node.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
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
  const activeShapeLabel = activeShapeMeta?.name || "Not detected yet";

  const openPhotoStep = (action) => {
    const target = document.querySelector(".step2-panel");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: "smooth" });
    }
    action?.();
  };

  const initialLoading =
    (shapesLoading && faceShapes.length === 0) ||
    (recommendations.loading &&
      !recommendations.data &&
      !recommendations.error);

  if (initialLoading) {
    return (
      <main className="sml-dark min-h-screen">
        <Seo
          title="StyleMyLook — Men's Hairstyle & Beard Recommendations"
          description="Find hairstyles and beard styles for your face shape. Compare consultation ideas, review barber-ready details, and save a guide for your next appointment."
          path="/"
          jsonLd={HOME_JSON_LD}
        />
        <BrandLoader
          variant="fullscreen"
          label="Loading your grooming consultation"
        />
      </main>
    );
  }

  return (
    <main className="sml-dark min-h-screen">
      <Seo
        title="StyleMyLook — Men's Hairstyle & Beard Recommendations"
        description="Find hairstyles and beard styles for your face shape. Compare consultation ideas, review barber-ready details, and save a guide for your next appointment."
        path="/"
        jsonLd={HOME_JSON_LD}
      />
      <ConsultationHero
        faceShapes={faceShapes}
        activeShape={activeShape}
        onSelectShape={applyFaceShape}
        onUploadPhoto={() => openPhotoStep(openFile)}
        onOpenCamera={() => openPhotoStep(openCamera)}
      />
      <section
        id="find-my-style"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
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

        <section id="face-shape-selection" className="mb-8">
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

          {shapesLoading && faceShapes.length === 0 ? (
            <LoadingState label="Loading face shapes..." />
          ) : shapesError && faceShapes.length === 0 ? (
            <ErrorState
              message={
                shapesError.message ||
                "Face shapes could not be loaded right now."
              }
              onRetry={reloadShapes}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {faceShapes.map((shape) => {
                const active = activeShape === shape.id;

                return (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => applyFaceShape(shape.id)}
                    aria-pressed={active}
                    disabled={shape.disabled}
                    title={
                      shape.disabled
                        ? "Recommendations for this face shape are coming soon."
                        : undefined
                    }
                    className={`face-shape-card ${
                      active ? "active" : ""
                    } ${shape.disabled ? "face-shape-card--disabled" : ""}`}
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
                        {FACE_SHAPE_SHORT_COPY[shape.id] || shape.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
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
                {detecting || detectMsg ? (
                  detecting ||
                  detectMsg === "Loading face detection model..." ||
                  detectMsg === "Loading image..." ||
                  detectMsg === "Processing captured photo..." ||
                  detectMsg === "Analyzing image..." ? (
                    <BrandLoader
                      variant="inline"
                      label="Grooming Your Experience"
                      className="step2-brand-loader"
                    />
                  ) : (
                    <p className="step2-feedback-status" role="status">
                      <span className="step2-status-dot" aria-hidden="true" />
                      {detectMsg}
                    </p>
                  )
                ) : null}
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
          {recommendations.loading ? (
            <LoadingState label="Loading recommendations for your face shape..." />
          ) : recommendations.error ? (
            <ErrorState
              message={
                recommendations.error.message ||
                "Recommendations could not be loaded right now."
              }
              onRetry={recommendations.reload}
            />
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="min-w-0">
                <h3
                  className="mb-3 text-lg"
                  style={{ fontFamily: "Manrope", fontWeight: 700 }}
                >
                  Recommend Hairstyle
                </h3>
                <div className="style-grid">
                  {styles.map((item) => (
                    <StyleCard
                      key={item.id}
                      item={item}
                      faceShape={activeShape}
                      active={selectedHairstyle?.id === item.id}
                      onSelect={selectStyle}
                    />
                  ))}
                  {styles.length === 0 && (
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
                  {beardMatches.map((item) => (
                    <StyleCard
                      key={item.id}
                      item={item}
                      faceShape={activeShape}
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
          )}

          {selectedHairstyle && (
            <div className="selected-guide-block" ref={hairGuideRef}>
              {hairstyleDetail.loading ? (
                <LoadingState label="Loading your barber guide..." />
              ) : hairstyleDetail.error ? (
                <ErrorState
                  message={
                    hairstyleDetail.error.message ||
                    "This guide could not be loaded."
                  }
                  onRetry={hairstyleDetail.reload}
                />
              ) : hairstyleDetail.data?.access?.state === "locked" ? (
                <LockedGuidePanel
                  access={hairstyleDetail.data.access}
                  faceShape={activeShape}
                />
              ) : hairstyleDetail.data ? (
                <BarberGuideCard
                  hairstyle={hairstyleDetail.data}
                  faceShape={activeShape}
                  saved={isFavorite(
                    hairstyleDetail.data.id,
                    hairstyleDetail.data.type,
                  )}
                  onSave={() =>
                    toggle(
                      buildFavoritePayload(hairstyleDetail.data, activeShape),
                    )
                  }
                />
              ) : null}
            </div>
          )}

          {selectedBeard && (
            <div className="selected-guide-block" ref={beardGuideRef}>
              {beardDetail.loading ? (
                <LoadingState label="Loading your barber guide..." />
              ) : beardDetail.error ? (
                <ErrorState
                  message={
                    beardDetail.error.message ||
                    "This guide could not be loaded."
                  }
                  onRetry={beardDetail.reload}
                />
              ) : beardDetail.data?.access?.state === "locked" ? (
                <LockedGuidePanel
                  access={beardDetail.data.access}
                  faceShape={activeShape}
                />
              ) : beardDetail.data ? (
                <BeardGuideCard
                  beard={beardDetail.data}
                  faceShape={activeShape}
                  saved={isFavorite(
                    beardDetail.data.id,
                    beardDetail.data.type,
                  )}
                  onSave={() =>
                    toggle(buildFavoritePayload(beardDetail.data, activeShape))
                  }
                />
              ) : null}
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
