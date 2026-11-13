import { faceShapes } from '../data/faceShapes.js'
import { hairstyles } from '../data/hairstyles.js'
import { beardStyles } from '../data/beardStyles.js'

export function getHairstyles({ faceShape, hairTexture, hairLength, fadeType, maintenance, query } = {}) {
  let results = [...hairstyles]
  if (faceShape) results = results.filter((s) => s.faceShapes.includes(faceShape))
  if (hairTexture) results = results.filter((s) => s.hairTextures?.includes(hairTexture))
  if (hairLength) results = results.filter((s) => s.hairLength === hairLength)
  if (fadeType) results = results.filter((s) => s.fadeType === fadeType)
  if (maintenance) results = results.filter((s) => s.maintenance === maintenance)
  if (query) {
    const q = query.toLowerCase()
    results = results.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))
  }
  return results
}

export function getBeardStyles({ faceShape, beardLength, maintenance, query } = {}) {
  let results = [...beardStyles]
  if (faceShape) results = results.filter((s) => s.faceShapes.includes(faceShape))
  if (beardLength) results = results.filter((s) => s.beardLength === beardLength)
  if (maintenance) results = results.filter((s) => s.maintenance === maintenance)
  if (query) {
    const q = query.toLowerCase()
    results = results.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))
  }
  return results
}

export function getFaceShapeById(id) {
  return faceShapes.find((f) => f.id === id) || null
}

export function getHairstyleById(id) {
  return hairstyles.find((s) => s.id === id) || null
}

export function getBeardStyleById(id) {
  return beardStyles.find((s) => s.id === id) || null
}

export function getRecommendations({ faceShape }) {
  const hair = faceShape ? hairstyles.filter((s) => s.faceShapes.includes(faceShape)) : hairstyles
  const beard = faceShape ? beardStyles.filter((s) => s.faceShapes.includes(faceShape)) : beardStyles
  return { hair, beard }
}
