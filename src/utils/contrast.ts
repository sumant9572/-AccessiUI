import type { CategoryScores, ContrastCheck, TestSession } from '../types'

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.replace('#', '')
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized
  const n = Number.parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')}`
}

function channelLuminance(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b)
}

export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground)
  const l2 = relativeLuminance(background)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function evaluateContrast(foreground: string, background: string): ContrastCheck {
  const ratio = contrastRatio(foreground, background)
  return {
    id: crypto.randomUUID(),
    foreground,
    background,
    ratio,
    aaNormal: ratio >= 4.5,
    aaaNormal: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  }
}

export function contrastStatus(ratio: number): 'pass' | 'warning' | 'fail' {
  if (ratio >= 4.5) return 'pass'
  if (ratio >= 3) return 'warning'
  return 'fail'
}

export function suggestForeground(background: string): string {
  return relativeLuminance(background) > 0.4 ? '#0B1020' : '#F8FAFC'
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function overallScore(scores: CategoryScores): number {
  return clampScore(
    scores.contrast * 0.25 +
      scores.keyboard * 0.2 +
      scores.typography * 0.2 +
      scores.motion * 0.15 +
      scores.responsive * 0.2,
  )
}

export function withOverall(scores: CategoryScores): CategoryScores & { overall: number } {
  return { ...scores, overall: overallScore(scores) }
}

export function emptyScores(): CategoryScores & { overall: number } {
  return withOverall({
    contrast: 0,
    keyboard: 0,
    typography: 0,
    motion: 0,
    responsive: 0,
  })
}

export function createSessionId(): string {
  return crypto.randomUUID()
}

export function sessionLabel(session: TestSession): string {
  return session.name || (session.source === 'demo' ? 'Interactive Demo' : 'Uploaded Interface')
}
