export type ThemeMode = 'light' | 'dark'

export type TestSource = 'upload' | 'demo'

export type IssueSeverity = 'critical' | 'warning' | 'pass' | 'info'

export type IssueCategory =
  | 'contrast'
  | 'keyboard'
  | 'typography'
  | 'motion'
  | 'responsive'
  | 'vision'
  | 'general'

export interface AccessibilityIssue {
  id: string
  title: string
  description: string
  suggestion: string
  severity: IssueSeverity
  category: IssueCategory
  wcag?: string
  visualOnly?: boolean
}

export interface CategoryScores {
  contrast: number
  keyboard: number
  typography: number
  motion: number
  responsive: number
}

export interface ContrastCheck {
  id: string
  foreground: string
  background: string
  ratio: number
  aaNormal: boolean
  aaaNormal: boolean
  aaLarge: boolean
  aaaLarge: boolean
}

export interface TestSession {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  source: TestSource
  imageDataUrl?: string
  scores: CategoryScores & { overall: number }
  issues: AccessibilityIssue[]
  contrastChecks: ContrastCheck[]
  notes: string
  keyboardCompleted: boolean
  motionPreference: 'full' | 'reduced'
  typographyScale: number
  status: 'draft' | 'complete'
}

export type VisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'grayscale'
  | 'lowVision'
  | 'highContrast'
  | 'largeText'
  | 'reducedMotion'

export interface Achievement {
  id: string
  title: string
  description: string
  unlockedAt?: string
}

export interface AppSettings {
  reducedMotion: boolean | 'system'
  showCustomCursor: boolean
}
