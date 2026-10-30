import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFavorites } from "../hooks/useFavorites.js";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { classifyFaceShapeFromLandmarks } from "../utils/faceShapeClassifier.js";
import BarberGuideCard from "../components/BarberGuideCard.jsx";
import BeardGuideCard from "../components/BeardGuideCard.jsx";
import { beardRecommendations } from "../data/beardRecommendations.js";
import { hairstyleRecommendations } from "../data/hairstyleRecommendations.js";
import { Camera, Image as ImageIcon, ShieldCheck, Upload, X } from "lucide-react";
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
    round: "M50 10 C25 10 13 29 13 50 C13 74 29 90 50 90 C71 90 87 74 87 50 C87 29 75 10 50 10Z",
    square: "M29 10 L71 10 C82 10 88 19 88 32 L84 68 C82 82 68 90 50 90 C32 90 18 82 16 68 L12 32 C12 19 18 10 29 10Z",
    heart: "M50 90 C39 77 15 55 15 33 C15 13 39 5 50 25 C61 5 85 13 85 33 C85 55 61 77 50 90Z",
    diamond: "M50 7 C65 7 82 28 84 47 C82 66 65 87 50 93 C35 87 18 66 16 47 C18 28 35 7 50 7Z",
    oblong: "M50 5 C27 5 25 29 27 51 C29 78 38 95 50 95 C62 95 71 78 73 51 C75 29 73 5 50 5Z",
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
  return classifyFaceShapeFromLandmarks(landmarks);
}

function formatProducts(value) {
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

function UploadImagesCard({ onSelect, variant = "card" }) {
  const isPreview = variant === "preview";

  return (
    <div
      className={`step2-action-card step2-upload-card ${isPreview ? "step2-upload-card--preview" : ""}`}
    >
      <div className="step2-action-content">
        <span
          className={`step2-icon-tile ${isPreview ? "step2-icon-tile--preview" : ""}`}
        >
          <ImageIcon
            size={isPreview ? 32 : 25}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </span>
        <div className="step2-action-copy">
          <h3
            className={`step2-action-title ${isPreview ? "step2-action-title--preview" : ""}`}
          >
            Upload Images
          </h3>
          <p className="step2-action-hint">PNG, JPG, GIF up to 4MB</p>
        </div>
        <button
          type="button"
          onClick={onSelect}
          className="step2-btn step2-btn-primary"
        >
          <Upload size={16} aria-hidden="true" />
          <span>Select Images</span>
        </button>
      </div>
    </div>
  );
}

function CameraCard({ onOpen, active }) {
  return (
    <div className="step2-action-card step2-camera-card">
      <div className="step2-action-content">
        <span className="step2-icon-tile">
          <Camera size={25} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <div className="step2-action-copy">
          <h3 className="step2-action-title">Open Camera</h3>
          <p className="step2-action-hint">
            Capture a photo using your camera
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          disabled={active}
          className="step2-btn step2-btn-primary"
        >
          <Camera size={16} aria-hidden="true" />
          <span>Open Camera</span>
        </button>
      </div>
    </div>
  );
}

function buildFavoritePayload(item, faceShape) {
  const faceShapeAdvice =
    typeof item.faceShapeAdvice === "string"
      ? item.faceShapeAdvice
      : item.faceShapeAdvice?.[faceShape] || "";

  return {
    id: item.id,
    type: item.type,
    name: item.name,
    faceShape,
    imageUrl: item.imageUrl || null,
    category: item.category || "",
    description: item.description || "",
    compatibility: item.compatibility || "",
    maintenance: item.maintenance || "",
    hairLength: item.hairLength || "",
    beardLength: item.beardLength || "",
    hairDensity: item.hairDensity || "",
    beardDensity: item.beardDensity || "",
    textureCompatibility: item.textureCompatibility || "",
    hairTypes: item.hairTypes || [],
    beardTypes: item.beardTypes || [],
    cheekCoverage: item.cheekCoverage || "",
    growthNote: item.growthNote || "",
    trimmingFrequency: item.trimmingFrequency || item.upkeep || "",
    recommendedLengths: item.recommendedLengths || {},
    faceShapeWhy: item.faceShapeWhy?.[faceShape] || item.whyItSuits || "",
    faceShapeAdvice,
    whyItSuits: item.whyItSuits || "",
    barberInstructions: item.barberInstructions || {},
    products: item.products || [],
    stylingTips: item.stylingTips || "",
    groomingTips: item.groomingTips || [],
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
          (style) => style.name === current.name && style.faceShapes.includes(shape),
        ) || null
      );
    };
    const preserveBeard = (current) => {
      if (!current) return null;
      if (current.faceShapes.includes(shape)) return current;
      return (
        beardRecommendations.find(
          (beard) => beard.name === current.name && beard.faceShapes.includes(shape),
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
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
        );
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "IMAGE",
          numFaces: 2,
        });
        if (mounted) landmarkerRef.current = landmarker;
        setDetectMsg("Face detection ready.");
      } catch (e) {
        setDetectMsg(
          "Model loading failed. Use manual face shape selection or retry.",
        );
      }
    })();
    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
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
        await new Promise((resolve) => {
          imgEl.onload = resolve;
          setTimeout(resolve, 1500);
        });
      }
      const res = landmarkerRef.current.detect(imgEl);
      const faces = res?.faceLandmarks || [];
      if (faces.length === 0) {
        setDetectMsg(
          "No face found. Please upload a photo with one clearly visible face or select manually.",
        );
        setDetecting(false);
        return;
      }
      if (faces.length > 1) {
        setDetectMsg(
          "Multiple faces found. Please upload a photo containing one clearly visible face.",
        );
        setDetecting(false);
        return;
      }
      const shape = classifyFaceShape(faces[0]);
      if (
        shape &&
        ["oval", "round", "square", "heart", "diamond", "oblong"].includes(
          shape,
        )
      ) {
        applyFaceShape(shape);
        setDetectMsg(
          `Detected face shape (estimate): ${shape.charAt(0).toUpperCase() + shape.slice(1)}. Recommendations updated.`,
        );
      } else {
        setDetectMsg(
          "Face detected but shape estimate uncertain. Use manual selection or try another photo.",
        );
      }
    } catch {
      setDetectMsg(
        "Detection failed. Retry or select your face shape manually.",
      );
    }
    setDetecting(false);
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
        <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {["Face Shape", "Photo", "Styles", "Barber Guide", "Save Guide"].map(
            (step, idx) => (
              <div
                key={step}
                className="rounded-xl border border-[#E8DDCA] bg-white px-3 py-2 text-center"
              >
                <div
                  className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]"
                  style={{ fontFamily: "Manrope" }}
                >
                  Step {idx + 1}
                </div>
                <div
                  className="text-sm"
                  style={{ fontFamily: "Manrope", fontWeight: 600 }}
                >
                  {step}
                </div>
              </div>
            ),
          )}
        </div>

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
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                className="text-lg sm:text-xl"
                style={{ fontFamily: "Manrope", fontWeight: 700 }}
              >
                Step 2 — Photo Upload, Camera & Face Detection
              </h2>
              <p
                className="text-sm text-[#77766F]"
                style={{ fontFamily: "Inter" }}
              >
                Upload a photo or capture one. The app detects your face,
                estimates shape, and auto-selects recommendations.
              </p>
            </div>
          </div>

          <div className="step2-grid">
            <div className="step2-controls">
              <UploadImagesCard onSelect={openFile} />
              <CameraCard onOpen={openCamera} active={cameraOpen} />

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
                          We could not load this image. Choose another file to
                          continue.
                        </p>
                        <button
                          type="button"
                          onClick={openFile}
                          className="step2-btn step2-btn-primary"
                        >
                          <Upload size={16} aria-hidden="true" />
                          <span>Select Images</span>
                        </button>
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
                    <div className="step2-preview-actions">
                      <button
                        type="button"
                        onClick={openFile}
                        className="step2-btn step2-btn-ghost"
                      >
                        <Upload size={16} aria-hidden="true" />
                        <span>Change Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={clearPhoto}
                        className="step2-btn step2-btn-ghost step2-btn-danger"
                      >
                        <X size={16} aria-hidden="true" />
                        <span>Remove Photo</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <UploadImagesCard variant="preview" onSelect={openFile} />
                )}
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="min-w-0">
              <h3
                className="mb-3 text-lg"
                style={{ fontFamily: "Manrope", fontWeight: 700 }}
              >
                Recommend Hairstyle
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {styles
                  .filter((s) => s.type === "hairstyle")
                  .map((item) => (
                    <article
                      key={item.id}
                      className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md min-w-0 ${selectedHairstyle?.id === item.id ? "border-[#A9825B]" : "border-[#E8DDCA]"}`}
                    >
                      <div className="h-32 md:h-40 w-full bg-[#EEE9DF]">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-32 md:h-40 w-full object-cover rounded-t-xl"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-2 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            className="text-sm"
                            style={{ fontFamily: "Manrope", fontWeight: 700 }}
                          >
                            {item.name}
                          </h4>
                          <span
                            className="rounded-full border border-[#A9825B]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#A9825B]"
                            style={{ fontFamily: "Manrope" }}
                          >
                            {item.maintenance}
                          </span>
                        </div>
                        <p
                          className="text-xs text-[#77766F]"
                          style={{ fontFamily: "Inter" }}
                        >
                          {item.compatibility}
                        </p>
                        <button
                          onClick={() => {
                            setSelected(item);
                            setSelectedHairstyle(item);
                          }}
                          aria-pressed={selectedHairstyle?.id === item.id}
                          className={`mt-1 rounded-lg px-3 py-1.5 text-sm ${selectedHairstyle?.id === item.id ? "bg-[#A9825B] text-white" : "bg-[#252622] text-white"}`}
                          style={{ fontFamily: "Manrope", fontWeight: 600 }}
                        >
                          {selectedHairstyle?.id === item.id
                            ? "Selected Style"
                            : "Select Style"}
                        </button>
                      </div>
                    </article>
                  ))}
                {styles.filter((s) => s.type === "hairstyle").length === 0 && (
                  <p
                    className="text-sm text-[#77766F]"
                    style={{ fontFamily: "Inter" }}
                  >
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {beardMatches.map((item) => (
                  <article
                    key={item.id}
                    className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md min-w-0 ${selectedBeard?.id === item.id ? "border-[#A9825B]" : "border-[#E8DDCA]"}`}
                  >
                    <div className="h-32 md:h-40 w-full bg-[#EEE9DF]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-32 md:h-40 w-full object-cover rounded-t-xl"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div
                          className="flex h-32 md:h-40 w-full items-center justify-center text-xs text-[#77766F]"
                          style={{ fontFamily: "Inter" }}
                        >
                          Reference image unavailable
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4
                          className="text-sm"
                          style={{ fontFamily: "Manrope", fontWeight: 700 }}
                        >
                          {item.name}
                        </h4>
                        <span
                          className="rounded-full border border-[#A9825B]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#A9825B]"
                          style={{ fontFamily: "Manrope" }}
                        >
                          {item.maintenance}
                        </span>
                      </div>
                      <p
                        className="text-xs text-[#77766F]"
                        style={{ fontFamily: "Inter" }}
                      >
                        {item.compatibility}
                      </p>
                      <button
                        onClick={() => {
                          setSelected(item);
                          setSelectedBeard(item);
                        }}
                        aria-pressed={selectedBeard?.id === item.id}
                        className={`mt-1 rounded-lg px-3 py-1.5 text-sm ${selectedBeard?.id === item.id ? "bg-[#A9825B] text-white" : "bg-[#252622] text-white"}`}
                        style={{ fontFamily: "Manrope", fontWeight: 600 }}
                      >
                        {selectedBeard?.id === item.id
                          ? "Selected Beard"
                          : "Select Beard"}
                      </button>
                    </div>
                  </article>
                ))}
                {beardMatches.length === 0 && (
                  <p
                    className="text-sm text-[#77766F]"
                    style={{ fontFamily: "Inter" }}
                  >
                    No beard matches for this face shape.
                  </p>
                )}
              </div>
            </div>
          </div>

          {selectedHairstyle && (
            <BarberGuideCard
              hairstyle={selectedHairstyle}
              faceShape={activeShape}
              saved={isFavorite(selectedHairstyle.id, selectedHairstyle.type)}
              onSave={() =>
                toggle(buildFavoritePayload(selectedHairstyle, activeShape))
              }
            />
          )}

          {selectedBeard && (
            <BeardGuideCard
              beard={selectedBeard}
              faceShape={activeShape}
              saved={isFavorite(selectedBeard.id, selectedBeard.type)}
              onSave={() => toggle(buildFavoritePayload(selectedBeard, activeShape))}
            />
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
