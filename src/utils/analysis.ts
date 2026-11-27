import type { AccessibilityIssue, CategoryScores } from '../types'
import { clampScore, contrastRatio, rgbToHex, withOverall } from './contrast'

export interface VisualAnalysis {
  scores: CategoryScores & { overall: number }
  issues: AccessibilityIssue[]
  dominantColors: string[]
  averageContrast: number
}

function issue(
  partial: Omit<AccessibilityIssue, 'id'>,
): AccessibilityIssue {
  return { id: crypto.randomUUID(), ...partial }
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Unable to load image'))
    img.src = src
  })
}

export async function analyzeScreenshot(dataUrl: string): Promise<VisualAnalysis> {
  const img = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  const max = 160
  const scale = Math.min(max / img.width, max / img.height, 1)
  canvas.width = Math.max(1, Math.round(img.width * scale))
  canvas.height = Math.max(1, Math.round(img.height * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    return {
      scores: withOverall({ contrast: 70, keyboard: 50, typography: 70, motion: 70, responsive: 70 }),
      issues: [],
      dominantColors: [],
      averageContrast: 4.5,
    }
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)

  const samples: number[] = []
  const buckets = new Map<string, number>()
  let dark = 0
  let light = 0

  const at = (x: number, y: number) => {
    const i = (y * width + x) * 4
    return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] }
  }

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const p = at(x, y)
      if (p.a < 20) continue
      const lum = 0.2126 * p.r + 0.7152 * p.g + 0.0722 * p.b
      if (lum < 80) dark++
      if (lum > 200) light++
      const hex = rgbToHex(Math.round(p.r / 32) * 32, Math.round(p.g / 32) * 32, Math.round(p.b / 32) * 32)
      buckets.set(hex, (buckets.get(hex) ?? 0) + 1)

      if (x + 3 < width) {
        const n = at(x + 3, y)
        const ratio = contrastRatio(rgbToHex(p.r, p.g, p.b), rgbToHex(n.r, n.g, n.b))
        if (ratio > 1.15) samples.push(ratio)
      }
      if (y + 3 < height) {
        const n = at(x, y + 3)
        const ratio = contrastRatio(rgbToHex(p.r, p.g, p.b), rgbToHex(n.r, n.g, n.b))
        if (ratio > 1.15) samples.push(ratio)
      }
    }
  }

  const averageContrast =
    samples.length === 0 ? 4 : samples.reduce((a, b) => a + b, 0) / samples.length
  const lowEdges = samples.filter((r) => r < 3).length
  const lowRatio = samples.length ? lowEdges / samples.length : 0

  const contrast = clampScore(100 - lowRatio * 90 + Math.min(12, (averageContrast - 3) * 6))
  const typography = clampScore(78 + (averageContrast - 4) * 4 - (width < 80 ? 8 : 0))
  const responsive = clampScore(img.width < 400 ? 62 : img.width < 900 ? 78 : 90)
  const motion = 82
  const keyboard = 55

  const dominantColors = [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([c]) => c)

  const issues: AccessibilityIssue[] = [
    issue({
      title: 'Screenshot analysis is visual-only',
      description:
        'Pixel inspection can estimate contrast and color usage, but cannot confirm keyboard access, semantics, ARIA, or screen reader behavior.',
      suggestion:
        'Use the Keyboard Tester and DOM-based demo, then validate with assistive technologies.',
      severity: 'info',
      category: 'general',
      visualOnly: true,
    }),
  ]

  if (contrast < 80) {
    issues.push(
      issue({
        title: 'Possible low-contrast regions',
        description: `About ${Math.round(lowRatio * 100)}% of sampled edges sit below a 3:1 contrast ratio. This often indicates faint text or washed-out controls.`,
        suggestion: 'Increase foreground/background contrast to at least 4.5:1 for body text (WCAG 1.4.3).',
        severity: contrast < 60 ? 'critical' : 'warning',
        category: 'contrast',
        wcag: '1.4.3 Contrast (Minimum)',
        visualOnly: true,
      }),
    )
  } else {
    issues.push(
      issue({
        title: 'Visual contrast looks generally healthy',
        description: `Average sampled edge contrast is ${averageContrast.toFixed(2)}:1.`,
        suggestion: 'Spot-check text overlays, placeholders, and disabled states in the Contrast Checker.',
        severity: 'pass',
        category: 'contrast',
        wcag: '1.4.3 Contrast (Minimum)',
        visualOnly: true,
      }),
    )
  }

  if (dark > light * 3) {
    issues.push(
      issue({
        title: 'Very dark interface detected',
        description: 'Most sampled pixels are dark. Low-vision users may need stronger highlights and larger type.',
        suggestion: 'Offer a high-contrast theme and verify focus rings remain visible on dark surfaces.',
        severity: 'warning',
        category: 'vision',
        visualOnly: true,
      }),
    )
  }

  if (img.width < 420) {
    issues.push(
      issue({
        title: 'Narrow capture may hide overflow issues',
        description: 'The uploaded image is relatively small. Horizontal overflow and touch targets cannot be fully judged.',
        suggestion: 'Re-test with desktop, tablet, and mobile captures in Responsive Preview.',
        severity: 'warning',
        category: 'responsive',
        visualOnly: true,
      }),
    )
  }

  issues.push(
    issue({
      title: 'Keyboard accessibility not verified',
      description: 'A screenshot cannot reveal tab order, focus traps, or missing focus indicators.',
      suggestion: 'Complete the Keyboard Navigation Tester and keep this category as a manual check.',
      severity: 'warning',
      category: 'keyboard',
      visualOnly: true,
    }),
  )

  return {
    scores: withOverall({ contrast, keyboard, typography, motion, responsive }),
    issues,
    dominantColors,
    averageContrast,
  }
}

export const DEMO_ISSUES: AccessibilityIssue[] = [
  {
    id: 'demo-contrast',
    title: 'Muted helper text fails WCAG AA',
    description: 'The demo checkout uses #9CA3AF on #F3F4F6 for helper copy (about 1.6:1).',
    suggestion: 'Use at least #4B5563 on this background, or darken the surface.',
    severity: 'critical',
    category: 'contrast',
    wcag: '1.4.3 Contrast (Minimum)',
  },
  {
    id: 'demo-focus',
    title: 'Primary CTA has a weak focus ring',
    description: 'The Pay now button relies on a 1px outline that is easy to miss.',
    suggestion: 'Provide a 2px+ high-contrast focus indicator that does not depend on color alone.',
    severity: 'warning',
    category: 'keyboard',
    wcag: '2.4.7 Focus Visible',
  },
  {
    id: 'demo-target',
    title: 'Icon-only control is below 24×24 CSS pixels',
    description: 'The overflow menu in the demo header is 20px, which is a poor touch target.',
    suggestion: 'Increase hit area to at least 24×24 (WCAG 2.5.8) and prefer 44×44 for touch.',
    severity: 'warning',
    category: 'responsive',
    wcag: '2.5.8 Target Size (Minimum)',
  },
  {
    id: 'demo-motion',
    title: 'Promo banner animates without a reduced-motion alternative',
    description: 'The pulsing badge can be distracting for vestibular disorders.',
    suggestion: 'Wrap animation in prefers-reduced-motion and provide a static state.',
    severity: 'warning',
    category: 'motion',
    wcag: '2.3.3 Animation from Interactions',
  },
  {
    id: 'demo-type',
    title: 'Dense product copy uses 12px type',
    description: 'Small type plus tight line-height reduces readability at 200% zoom.',
    suggestion: 'Use 16px body text and a line-height around 1.5.',
    severity: 'warning',
    category: 'typography',
    wcag: '1.4.4 Resize Text',
  },
  {
    id: 'demo-pass-structure',
    title: 'Main landmark is present in the live demo',
    description: 'The interactive demo exposes a labelled main region and heading hierarchy.',
    suggestion: 'Keep landmarks when you ship the real product.',
    severity: 'pass',
    category: 'general',
    wcag: '1.3.1 Info and Relationships',
  },
]

export const DEMO_SCORES: CategoryScores = {
  contrast: 61,
  keyboard: 68,
  typography: 72,
  motion: 64,
  responsive: 70,
}
