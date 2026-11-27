import type { VisionMode } from '../types'

type Matrix = [number, number, number, number, number, number, number, number, number]

const MATRICES: Record<Extract<VisionMode, 'protanopia' | 'deuteranopia' | 'tritanopia'>, Matrix> = {
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
}

export function applyVisionMatrix(
  data: Uint8ClampedArray,
  matrix: Matrix,
): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    data[i] = r * matrix[0] + g * matrix[1] + b * matrix[2]
    data[i + 1] = r * matrix[3] + g * matrix[4] + b * matrix[5]
    data[i + 2] = r * matrix[6] + g * matrix[7] + b * matrix[8]
  }
}

export function applyGrayscale(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const y = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
    data[i] = y
    data[i + 1] = y
    data[i + 2] = y
  }
}

export function applyLowVision(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i] * 0.72 + 40
    data[i + 1] = data[i + 1] * 0.72 + 40
    data[i + 2] = data[i + 2] * 0.72 + 40
  }
}

export function cssFilterForMode(mode: VisionMode): string {
  switch (mode) {
    case 'protanopia':
      return 'url(#protanopia)'
    case 'deuteranopia':
      return 'url(#deuteranopia)'
    case 'tritanopia':
      return 'url(#tritanopia)'
    case 'grayscale':
      return 'grayscale(1)'
    case 'lowVision':
      return 'blur(1.6px) contrast(0.85) brightness(1.08)'
    case 'highContrast':
      return 'contrast(1.55) saturate(1.2)'
    case 'largeText':
      return 'none'
    case 'reducedMotion':
      return 'none'
    default:
      return 'none'
  }
}

export function simulateCanvas(source: HTMLCanvasElement, mode: VisionMode): HTMLCanvasElement {
  const out = document.createElement('canvas')
  out.width = source.width
  out.height = source.height
  const ctx = out.getContext('2d')
  if (!ctx) return out
  ctx.drawImage(source, 0, 0)
  if (mode === 'normal' || mode === 'largeText' || mode === 'reducedMotion' || mode === 'highContrast') {
    if (mode === 'highContrast') {
      const image = ctx.getImageData(0, 0, out.width, out.height)
      const d = image.data
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i] < 128 ? d[i] * 0.55 : Math.min(255, d[i] * 1.25)
        d[i + 1] = d[i + 1] < 128 ? d[i + 1] * 0.55 : Math.min(255, d[i + 1] * 1.25)
        d[i + 2] = d[i + 2] < 128 ? d[i + 2] * 0.55 : Math.min(255, d[i + 2] * 1.25)
      }
      ctx.putImageData(image, 0, 0)
    }
    return out
  }
  const image = ctx.getImageData(0, 0, out.width, out.height)
  if (mode === 'grayscale') applyGrayscale(image.data)
  else if (mode === 'lowVision') applyLowVision(image.data)
  else applyVisionMatrix(image.data, MATRICES[mode])
  ctx.putImageData(image, 0, 0)
  return out
}

export const VISION_LABELS: Record<VisionMode, string> = {
  normal: 'Normal',
  protanopia: 'Protanopia',
  deuteranopia: 'Deuteranopia',
  tritanopia: 'Tritanopia',
  grayscale: 'Grayscale',
  lowVision: 'Low Vision',
  highContrast: 'High Contrast',
  largeText: 'Large Text',
  reducedMotion: 'Reduced Motion',
}
