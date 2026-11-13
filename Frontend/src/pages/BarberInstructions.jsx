import React, { useState } from 'react'

export default function BarberInstructions() {
  const [copied, setCopied] = useState(false)
  const [note, setNote] = useState('')
  const instructions = `FORME — Men's Grooming Studio\n\nBARBER GUIDE\n\nStyle: Selected style from consultation\nFace Shape: As confirmed\n\nHaircut Instructions:\n- Request: Tailored cut based on selected style\n- Top: Approximate length as discussed\n- Sides / Back: Blend with desired fade or taper\n- Transition: Clean blending between sections\n- Finish: Texture and edge refinement\n\nBeard Instructions:\n- Style: As selected\n- Cheek Line: Clean or tapered to preference\n- Neckline: Below jawline, above Adam's apple\n- Mustache / Sideburns: Blend to preference\n- Trim: Even length with refined edges\n\nStyling Notes:\n- Use suitable product for hair type\n- Maintain shape with regular trims\n\nPersonal Note:\n${note || '(Add your notes below)'}\n\nImportant:\n- Measurements are approximate. Confirm with barber based on hair texture, density, hairline, and growth pattern.\n- This guide is for consultation purposes.`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(instructions)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const print = () => {
    window.print()
  }

  const download = () => {
    const blob = new Blob([instructions], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'forme-barber-guide.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="section">
      <header className="section-header">
        <span className="eyebrow" style={{ fontFamily: 'var(--font-label)' }}>Barber Consultation</span>
        <h1 className="section-heading">Barber Guide</h1>
        <p className="section-subheading">Clean, readable guide to show your barber. Save, download, or print.</p>
      </header>
      <div className="barber-card" style={{ background: 'var(--gradient-card)', borderColor: 'var(--border)' }}>
        <div className="detail-block">
          <h2 style={{ fontFamily: 'var(--font-display)' }}>Personal Note</h2>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add preferences, concerns, or references..." style={{ width: '100%', minHeight: '90px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', padding: 'var(--space-3)' }} />
        </div>
        <pre className="barber-text">{instructions.replace(`\n${note || '(Add your notes below)'}\n`, `\n${note || ''}\n`)}</pre>
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={copy}>{copied ? 'Copied' : 'Copy Guide'}</button>
          <button className="btn btn-ghost" onClick={download}>Download Guide</button>
          <button className="btn btn-ghost" onClick={print}>Print Guide</button>
        </div>
      </div>
    </section>
  )
}
