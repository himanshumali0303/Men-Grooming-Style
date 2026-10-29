import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { classifyFaceShapeFromLandmarks } from '../utils/faceShapeClassifier.js'
import '../styles/FindMyStyle.css'

const faceShapes = [
  { id: 'oval', name: 'Oval', desc: 'Balanced proportions' },
  { id: 'round', name: 'Round', desc: 'Fuller cheeks' },
  { id: 'square', name: 'Square', desc: 'Strong jawline' },
  { id: 'heart', name: 'Heart', desc: 'Wider forehead' },
  { id: 'diamond', name: 'Diamond', desc: 'Defined cheekbones' },
  { id: 'oblong', name: 'Oblong', desc: 'Longer proportions' },
]

const hairstyles = [
  { id: 'hs-1', name: 'Classic Crew Cut', imageUrl: '/assets/Hairstyles/STRAIGHT.png', faceShapes: ['oval', 'square', 'diamond'], type: 'hairstyle', compatibility: 'High Compatibility', maintenance: 'Low Maintenance', cut: 'Short tapered sides, slightly longer top with clean neckline.', blend: 'Seamless taper between top and sides with refined temple blend.', products: 'Light pomade or styling cream. Comb or finger style.', upkeep: 'Trim every 3–4 weeks.' },
  { id: 'hs-2', name: 'Side Part', imageUrl: '/assets/Hairstyles/WAVY.png', faceShapes: ['oval', 'heart', 'diamond'], type: 'hairstyle', compatibility: 'High Compatibility', maintenance: 'Low Maintenance', cut: 'Medium length on top with defined part, balanced sides.', blend: 'Soft scissor blend with clean ear and neckline shaping.', products: 'Medium hold pomade or cream.', upkeep: 'Trim every 4–5 weeks.' },
  { id: 'hs-3', name: 'Textured Quiff', imageUrl: '/assets/Hairstyles/WAVY.png', faceShapes: ['oval', 'square', 'diamond'], type: 'hairstyle', compatibility: 'High Compatibility', maintenance: 'Mid Maintenance', cut: 'Longer front/top with mid taper on sides and back.', blend: 'Graduated fade blend with texture left on crown.', products: 'Matte paste for separation and hold.', upkeep: 'Trim every 3–4 weeks.' },
  { id: 'hs-4', name: 'Cropped Curls', imageUrl: '/assets/Hairstyles/CURLY.png', faceShapes: ['oval', 'diamond', 'round'], type: 'hairstyle', compatibility: 'High Compatibility', maintenance: 'Mid Maintenance', cut: 'Controlled curl length on top with tapered sides.', blend: 'Conservative taper to preserve curl shape.', products: 'Curl cream or leave-in with light hold.', upkeep: 'Trim every 4–6 weeks.' },
  { id: 'hs-5', name: 'Taper Cut', imageUrl: '/assets/Hairstyles/TAPER.png', faceShapes: ['oval', 'square', 'round'], type: 'hairstyle', compatibility: 'High Compatibility', maintenance: 'Low Maintenance', cut: 'Gradual taper from top to neckline with clean lines.', blend: 'Smooth transition between lengths with precise edge work.', products: 'Light hold cream or water-based pomade.', upkeep: 'Trim every 3–4 weeks.' },
]

const beards = [
  { id: 'bd-1', name: 'Sharp Stubble', imageUrl: '/assets/Beards/oval/oval-stubble.png', faceShapes: ['oval', 'square'], type: 'beard', compatibility: 'High Compatibility', maintenance: 'Low Maintenance', cut: 'Even 1–3mm stubble with defined edges.', blend: 'Tapered neckline below jaw, blended sideburns.', products: 'Beard trimmer with guard, light balm optional.', upkeep: 'Shape every 2–3 days.' },
  { id: 'bd-2', name: 'Corporate Beard', imageUrl: '/assets/Beards/oval/oval-corporate.png', faceShapes: ['oval', 'square'], type: 'beard', compatibility: 'High Compatibility', maintenance: 'Mid Maintenance', cut: 'Neat 3–6mm length with clean cheek line.', blend: 'Tight neckline, blended sideburns, even length.', products: 'Beard oil/balm for control.', upkeep: 'Trim weekly.' },
  { id: 'bd-3', name: 'Full Beard', imageUrl: '/assets/Beards/oval/oval-full beard.png', faceShapes: ['oval', 'square'], type: 'beard', compatibility: 'High Compatibility', maintenance: 'Mid Maintenance', cut: 'Full coverage shaped to jaw with tapered underside.', blend: 'Under-jaw taper, neckline defined below jaw.', products: 'Beard oil, brush for shape.', upkeep: 'Shape every 2–4 weeks.' },
  { id: 'bd-4', name: 'Goatee Style', imageUrl: '/assets/Beards/oval/oval-goatee.png', faceShapes: ['oval', 'heart', 'diamond'], type: 'beard', compatibility: 'High Compatibility', maintenance: 'Mid Maintenance', cut: 'Focused chin coverage with defined outline.', blend: 'Clean cheeks, tight neckline.', products: 'Precision trimmer.', upkeep: 'Trim weekly.' },
]

function FaceIcon({ shape }) {
  if (shape === 'round') return <svg viewBox="0 0 48 60" className="h-10 w-8"><ellipse cx="24" cy="30" rx="16" ry="20" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
  if (shape === 'square') return <svg viewBox="0 0 48 60" className="h-10 w-8"><rect x="8" y="10" width="32" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
  if (shape === 'heart') return <svg viewBox="0 0 48 60" className="h-10 w-8"><path d="M24 52 C14 42, 8 30, 12 22 C16 14, 24 16, 24 22 C24 16, 32 14, 36 22 C40 30, 34 42, 24 52 Z" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
  if (shape === 'diamond') return <svg viewBox="0 0 48 60" className="h-10 w-8"><polygon points="24,8 36,30 24,52 12,30" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
  return <svg viewBox="0 0 48 60" className="h-10 w-8"><ellipse cx="24" cy="30" rx="14" ry="20" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
}

function classifyFaceShape(landmarks) {
  return classifyFaceShapeFromLandmarks(landmarks)
}

export default function FindMyStyle() {
  const fileRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const imgRef = useRef(null)
  const landmarkerRef = useRef(null)
  const [activeShape, setActiveShape] = useState('oval')
  const [preview, setPreview] = useState(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [fileError, setFileError] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [detecting, setDetecting] = useState(false)
  const [detectMsg, setDetectMsg] = useState('')
  const { toggle, isFavorite } = useFavorites()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm')
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: '/models/face_landmarker.task', delegate: 'GPU' },
          runningMode: 'IMAGE',
          numFaces: 2,
        })
        if (mounted) landmarkerRef.current = landmarker
        setDetectMsg('Face detection ready.')
      } catch (e) {
        setDetectMsg('Model loading failed. Use manual face shape selection or retry.')
      }
    })()
    return () => {
      mounted = false
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
      if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [])

  const runDetection = async (imgEl) => {
    if (!landmarkerRef.current || !imgEl) {
      setDetectMsg('Face detection not ready. Try again or select manually.')
      return
    }
    setDetecting(true)
    setDetectMsg('Analyzing image...')
    try {
      if (imgEl.complete === false) {
        await new Promise((resolve) => {
          imgEl.onload = resolve
          setTimeout(resolve, 1500)
        })
      }
      const res = landmarkerRef.current.detect(imgEl)
      const faces = res?.faceLandmarks || []
      if (faces.length === 0) {
        setDetectMsg('No face found. Please upload a photo with one clearly visible face or select manually.')
        setDetecting(false)
        return
      }
      if (faces.length > 1) {
        setDetectMsg('Multiple faces found. Please upload a photo containing one clearly visible face.')
        setDetecting(false)
        return
      }
      const shape = classifyFaceShape(faces[0])
      if (shape && ['oval', 'round', 'square', 'heart', 'diamond', 'oblong'].includes(shape)) {
        setActiveShape(shape)
        setSelected(null)
        setDetectMsg(`Detected face shape (estimate): ${shape.charAt(0).toUpperCase() + shape.slice(1)}. Recommendations updated.`)
      } else {
        setDetectMsg('Face detected but shape estimate uncertain. Use manual selection or try another photo.')
      }
    } catch {
      setDetectMsg('Detection failed. Retry or select your face shape manually.')
    }
    setDetecting(false)
  }

  const styles = useMemo(() => {
    const list = [...hairstyles, ...beards]
    return list.filter((s) => s.faceShapes.includes(activeShape))
  }, [activeShape])

  const openFile = () => {
    setFileError('')
    fileRef.current?.click()
  }
  const onFile = (e) => {
    setFileError('')
    setDetectMsg('Loading image...')
    setSelected(null)
    const f = e.target.files?.[0]
    if (!f) return
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    if (!ok) {
      setFileError('Please upload a JPG, PNG, or WebP image.')
      setDetectMsg('')
      e.target.value = ''
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setFileError('File too large. Please use an image under 5MB.')
      setDetectMsg('')
      e.target.value = ''
      return
    }
    if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    setPreview(URL.createObjectURL(f))
    e.target.value = ''
    setTimeout(() => {
      if (imgRef.current) {
        if (imgRef.current.complete) {
          runDetection(imgRef.current)
        } else {
          imgRef.current.onload = () => runDetection(imgRef.current)
        }
      }
    }, 60)
  }
  const openCamera = async () => {
    setCameraError('')
    setDetectMsg('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraOpen(true)
    } catch {
      setCameraError('Camera access denied or unavailable. You can upload a photo instead.')
    }
  }
  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOpen(false)
  }
  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) return
      setSelected(null)
      setDetectMsg('Processing captured photo...')
      if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
      const url = URL.createObjectURL(blob)
      setPreview(url)
      closeCamera()
      setTimeout(() => {
        if (imgRef.current) {
          if (imgRef.current.complete) {
            runDetection(imgRef.current)
          } else {
            imgRef.current.onload = () => runDetection(imgRef.current)
          }
        }
      }, 60)
    }, 'image/jpeg', 0.9)
  }
  const clearPhoto = () => {
    if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    setPreview(null)
    setFileError('')
    setDetectMsg('')
  }

  const downloadGuide = () => {
    if (!selected) return
    const w = window.open('', '_blank', 'width=900,height=700')
    if (!w) {
      window.print()
      return
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>FORME Stylist Guide - ${selected.name}</title><style>body{font-family:Inter,system-ui;margin:40px;color:#252622}h1{font-family:Manrope;font-size:28px;margin:0}h2{font-family:Manrope;font-size:18px;margin-top:24px}p{color:#77766F;line-height:1.7}.brand{letter-spacing:0.48em;text-transform:uppercase;font-size:12px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}.card{border:1px solid #E8DDCA;border-radius:12px;padding:16px}@media print{body{margin:20px}}</style></head><body><div class="brand">FORME</div><h1>${selected.name}</h1><p>Type: ${selected.type} • Compatibility: ${selected.compatibility} • Maintenance: ${selected.maintenance} • Face Shape: ${activeShape}</p><div class="grid"><div class="card"><h2>Cut & Taper Specifications</h2><p>${selected.cut}</p></div><div class="card"><h2>Sides & Back Blending Profiles</h2><p>${selected.blend}</p></div><div class="card"><h2>Styling Products & Upkeep Methods</h2><p>${selected.products}</p><p>${selected.upkeep}</p></div></div><p style="margin-top:32px;font-size:12px;">Generated by StyleMyLook • ${new Date().toLocaleDateString()}</p></body></html>`
    w.document.write(html)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 300)
  }
  const saveConfig = () => {
    if (!selected) return
    try {
      toggle({ id: selected.id, type: selected.type, name: selected.name })
      const cfg = { faceShape: activeShape, styleId: selected.id, styleType: selected.type, styleName: selected.name, ts: Date.now() }
      localStorage.setItem('stylemylook-config', JSON.stringify(cfg))
    } catch {}
  }
  const saved = selected ? isFavorite(selected.id, selected.type) : false

  return (
   <main className="sml-dark min-h-screen">
      <section id="find-my-style" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-3">
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>STYLEMYLOOK — PERSONAL GROOMING CONSULTATION</span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Find My Style</h1>
          <p className="max-w-2xl text-base text-[#77766F]" style={{ fontFamily: 'Inter' }}>Premium editorial grooming consultation — face shape, photo or camera, personalized styles, barber guide, save and print.</p>
        </header>
        <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {['Face Shape', 'Photo', 'Styles', 'Barber Guide', 'Save Guide'].map((step, idx) => (
            <div key={step} className="rounded-xl border border-[#E8DDCA] bg-white px-3 py-2 text-center">
              <div className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>Step {idx + 1}</div>
              <div className="text-sm" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>{step}</div>
            </div>
          ))}
        </div>

        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Step 1 — Face Geometry Selection</h2>
            <span className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>Default: Oval</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {faceShapes.map((shape) => {
              const active = activeShape === shape.id
              return (
                <button key={shape.id} onClick={() => setActiveShape(shape.id)} className={`flex items-center gap-3 rounded-xl border p-4 transition-all ${active ? 'border-[#A9825B] shadow-sm' : 'border-[#E8DDCA] bg-white hover:shadow-sm'}`}>
                  <div className={active ? 'text-[#A9825B]' : 'text-[#252622]'}><FaceIcon shape={shape.id} /></div>
                  <div className="text-left">
                    <p className="text-sm" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>{shape.name}</p>
                    <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>Face Geometry</p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-[#E8DDCA] bg-[#EEE9DF]/60 p-4 sm:p-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg sm:text-xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Step 2 — Photo Upload, Camera & Face Detection</h2>
              <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>Upload a photo or capture one. The app detects your face, estimates shape, and auto-selects recommendations.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button onClick={openFile} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-3 text-left transition hover:shadow-sm" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>
                  <div>Upload Photo Profile</div>
                  <div className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter', fontWeight: 400 }}>JPG, PNG, WebP</div>
                </button>
                <button onClick={openCamera} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-3 text-left transition hover:shadow-sm" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>
                  <div>Open Camera View</div>
                  <div className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter', fontWeight: 400 }}>Capture in browser</div>
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
              {fileError && <p className="text-sm text-[#A4483F]" style={{ fontFamily: 'Inter' }}>{fileError}</p>}
              {cameraError && <p className="text-sm text-[#A4483F]" style={{ fontFamily: 'Inter' }}>{cameraError}</p>}
              {(detecting || detectMsg) && <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{detecting ? 'Detecting face...' : detectMsg}</p>}
              <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>Photos processed locally. No uploads to external services.</p>
            </div>
            <div className="flex items-center justify-center">
              <div className="aspect-square w-48 sm:w-56 md:w-64 overflow-hidden rounded-2xl border border-[#E8DDCA] bg-white">
                {cameraOpen ? (
                  <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
                ) : preview ? (
                  <img ref={imgRef} src={preview} alt="Profile preview" className="h-full w-full object-cover"  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-center text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>Upload or capture photo</div>
                )}
              </div>
            </div>
          </div>
          <canvas ref={canvasRef} hidden />
          {cameraOpen && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={capture} className="rounded-xl bg-[#A9825B] px-4 py-2 text-white" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Capture Photo</button>
              <button onClick={closeCamera} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-2" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Close Camera</button>
            </div>
          )}
          {preview && !cameraOpen && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={openFile} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-2" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Change Photo</button>
              <button onClick={clearPhoto} className="rounded-xl border border-[#E8DDCA] bg-white px-4 py-2" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Remove Photo</button>
            </div>
          )}
        </section>

        <section className="mb-8">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>STEP 3</span>
              <h2 className="mt-1 text-xl sm:text-2xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Personalized Recommendations</h2>
              <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{detectMsg && detectMsg.includes('Detected') ? 'Recommendations based on detected face shape.' : 'Hairstyles and beards filtered by your active face shape.'}</p>
            </div>
            <span className="text-[10px] tracking-[0.14em] uppercase text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>Active Face Shape: {activeShape}</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="min-w-0">
              <h3 className="mb-3 text-lg" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Recommend Hairstyle</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {styles.filter((s) => s.type === 'hairstyle').map((item) => (
                  <article key={item.id} className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md min-w-0 ${selected?.id === item.id ? 'border-[#A9825B]' : 'border-[#E8DDCA]'}`}>
                    <div className="h-32 md:h-40 w-full bg-[#EEE9DF]">
                      <img src={item.imageUrl} alt={item.name} className="h-32 md:h-40 w-full object-cover rounded-t-xl" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                    </div>
                    <div className="flex flex-col gap-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>{item.name}</h4>
                        <span className="rounded-full border border-[#A9825B]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>{item.maintenance}</span>
                      </div>
                      <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>{item.compatibility}</p>
                      <button onClick={() => setSelected(item)} className={`mt-1 rounded-lg px-3 py-1.5 text-sm ${selected?.id === item.id ? 'bg-[#A9825B] text-white' : 'bg-[#252622] text-white'}`} style={{ fontFamily: 'Manrope', fontWeight: 600 }}>{selected?.id === item.id ? 'Selected Style' : 'Select Style'}</button>
                    </div>
                  </article>
                ))}
                {styles.filter((s) => s.type === 'hairstyle').length === 0 && <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>No hairstyle matches for this face shape.</p>}
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="mb-3 text-lg" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Recommend Beard</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {styles.filter((s) => s.type === 'beard').map((item) => (
                  <article key={item.id} className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md min-w-0 ${selected?.id === item.id ? 'border-[#A9825B]' : 'border-[#E8DDCA]'}`}>
                    <div className="h-32 md:h-40 w-full bg-[#EEE9DF]">
                      <img src={item.imageUrl} alt={item.name} className="h-32 md:h-40 w-full object-cover rounded-t-xl" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                    </div>
                    <div className="flex flex-col gap-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>{item.name}</h4>
                        <span className="rounded-full border border-[#A9825B]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#A9825B]" style={{ fontFamily: 'Manrope' }}>{item.maintenance}</span>
                      </div>
                      <p className="text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>{item.compatibility}</p>
                      <button onClick={() => setSelected(item)} className={`mt-1 rounded-lg px-3 py-1.5 text-sm ${selected?.id === item.id ? 'bg-[#A9825B] text-white' : 'bg-[#252622] text-white'}`} style={{ fontFamily: 'Manrope', fontWeight: 600 }}>{selected?.id === item.id ? 'Selected Style' : 'Select Style'}</button>
                    </div>
                  </article>
                ))}
                {styles.filter((s) => s.type === 'beard').length === 0 && <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>No beard matches for this face shape.</p>}
              </div>
            </div>
          </div>
        </section>

        {selected ? (
          <section className="mb-8 rounded-2xl border border-[#E8DDCA] bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[10px] tracking-[0.14em] uppercase text-[#77766F]" style={{ fontFamily: 'Manrope' }}>STEP 4 — BARBER GUIDE CANVAS</span>
                <h2 className="mt-1 text-xl sm:text-2xl" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Your Barber Guide</h2>
                <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{selected.name} • Face Shape: {activeShape} • {selected.maintenance}</p>
              </div>
              <img src={selected.imageUrl} alt={selected.name} className="h-16 w-16 rounded-xl border border-[#E8DDCA] object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3 className="mb-2 text-sm" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Cut & Taper Specifications</h3>
                <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{selected.cut}</p>
              </div>
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3 className="mb-2 text-sm" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Sides & Back Blending Profiles</h3>
                <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{selected.blend}</p>
              </div>
              <div className="rounded-xl border border-[#E8DDCA] p-4">
                <h3 className="mb-2 text-sm" style={{ fontFamily: 'Manrope', fontWeight: 700 }}>Styling Products & Upkeep Methods</h3>
                <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{selected.products}</p>
                <p className="mt-2 text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>{selected.upkeep}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={downloadGuide} className="rounded-xl bg-[#A9825B] px-4 py-3 text-white" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>Download Stylist Guide (PDF)</button>
              <button onClick={saveConfig} className="rounded-xl border border-[#252622] px-4 py-3" style={{ fontFamily: 'Manrope', fontWeight: 600 }}>{saved ? 'Saved to My Guides' : 'Save Selected Configuration'}</button>
            </div>
            <p className="mt-3 text-xs text-[#77766F]" style={{ fontFamily: 'Inter' }}>Print dialog will open for PDF export. Navigation and controls are excluded in print.</p>
          </section>
        ) : (
          <section className="mb-8 rounded-2xl border border-dashed border-[#E8DDCA] bg-white/70 p-6 text-center">
            <p className="text-sm text-[#77766F]" style={{ fontFamily: 'Inter' }}>Select a style from the discovery grid to reveal the barber guide.</p>
          </section>
        )}
      </section>
    </main>
  )
}
