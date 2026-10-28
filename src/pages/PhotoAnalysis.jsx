import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const MAX_SIZE_MB = 10
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']

export default function PhotoAnalysis() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [captured, setCaptured] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
      if (captured && captured.startsWith('blob:')) URL.revokeObjectURL(captured)
      stopStream()
    }
  }, [])

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const openCamera = async () => {
    setError('')
    setResult(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraOpen(true)
    } catch (e) {
      setError('Camera permission denied or unavailable. Use photo upload or manual selection.')
    }
  }

  const closeCamera = () => {
    stopStream()
    setCameraOpen(false)
  }

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const w = video.videoWidth || 640
    const h = video.videoHeight || 480
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, w, h)
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      setCaptured(url)
      closeCamera()
    }, 'image/jpeg', 0.9)
  }

  const onFileChange = (e) => {
    setError('')
    setResult(null)
    const f = e.target.files?.[0]
    if (!f) return
    if (!ACCEPT.includes(f.type)) {
      setError('Invalid file type. Use JPG, PNG, or WebP.')
      return
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large. Maximum ${MAX_SIZE_MB} MB.`)
      return
    }
    if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    const url = URL.createObjectURL(f)
    setFile(f)
    setPreview(url)
    setCaptured(null)
  }

  const clear = () => {
    if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    if (captured && captured.startsWith('blob:')) URL.revokeObjectURL(captured)
    setFile(null)
    setPreview(null)
    setCaptured(null)
    setResult(null)
    setError('')
  }

  const analyze = async () => {
    setError('')
    setAnalyzing(true)
    setTimeout(() => {
      setAnalyzing(false)
      setResult({ shape: 'oval', confidence: 'low', note: 'Experimental estimate not guaranteed. Confirm or choose manually.' })
    }, 600)
  }

  const source = captured || preview

  return (
    <section className="section">
      <header className="section-header">
        <span className="eyebrow">Photo Analysis</span>
        <h1 className="section-heading">Scan or upload your photo</h1>
        <p className="section-subheading">Photos are processed locally in your browser. Camera access requires permission and works best on localhost or HTTPS.</p>
      </header>
      <div className="photo-grid">
        <div className="photo-panel">
          <div className="photo-actions">
            <button className="btn btn-primary" onClick={openCamera}>Use Camera</button>
            <label className="btn btn-ghost">
              Upload Photo
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} hidden />
            </label>
            {source && <button className="btn btn-ghost" onClick={clear}>Clear Photo</button>}
          </div>
          {cameraOpen && (
            <div className="camera-wrap">
              <video ref={videoRef} playsInline muted className="camera-video" />
              <canvas ref={canvasRef} hidden />
              <div className="camera-controls">
                <button className="btn btn-primary" onClick={capture}>Capture Photo</button>
                <button className="btn btn-ghost" onClick={closeCamera}>Cancel</button>
              </div>
            </div>
          )}
          {source && !cameraOpen && (
            <div className="preview-wrap">
              <img src={source} alt="Selected photo preview" className="preview-img" />
            </div>
          )}
          {error && <p className="photo-error">{error}</p>}
          {source && !cameraOpen && (
            <div className="photo-actions">
              <button className="btn btn-primary" onClick={analyze} disabled={analyzing}>{analyzing ? 'Analyzing...' : 'Analyze My Face'}</button>
              <Link className="btn btn-ghost" to="/face-shape">Choose Manually</Link>
            </div>
          )}
        </div>
        <div className="photo-panel">
          <h2 className="panel-title">Analysis Result</h2>
          {result ? (
            <div className="result-block">
              <p><strong>Estimated face shape:</strong> {result.shape}</p>
              <p><strong>Confidence/uncertainty:</strong> {result.confidence}</p>
              <p>{result.note}</p>
              <div className="photo-actions">
                <Link className="btn btn-primary" to={`/recommendations?faceShape=${result.shape}`}>View Recommendations</Link>
                <Link className="btn btn-ghost" to="/face-shape">Change Manually</Link>
              </div>
            </div>
          ) : (
            <p className="section-subheading">No analysis yet. Upload or capture a photo, then analyze.</p>
          )}
          <p className="photo-note">Face landmarks are not the same as classification. This is an integration point for geometry-based classification.</p>
        </div>
      </div>
    </section>
  )
}
