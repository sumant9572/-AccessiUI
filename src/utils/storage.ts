import type { Achievement, AppSettings, TestSession, ThemeMode } from '../types'

const KEYS = {
  sessions: 'accessiui.sessions',
  settings: 'accessiui.settings',
  theme: 'accessiui.theme',
  achievements: 'accessiui.achievements',
  activeId: 'accessiui.activeSession',
} as const

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadSessions(): TestSession[] {
  return read<TestSession[]>(KEYS.sessions, [])
}

export function saveSessions(sessions: TestSession[]): void {
  write(KEYS.sessions, sessions)
}

export function loadSettings(): AppSettings {
  return read<AppSettings>(KEYS.settings, {
    reducedMotion: 'system',
    showCustomCursor: true,
  })
}

export function saveSettings(settings: AppSettings): void {
  write(KEYS.settings, settings)
}

export function loadTheme(): ThemeMode {
  return read<ThemeMode>(KEYS.theme, 'dark')
}

export function saveTheme(theme: ThemeMode): void {
  write(KEYS.theme, theme)
}

export function loadAchievements(): Achievement[] {
  return read<Achievement[]>(KEYS.achievements, [])
}

export function saveAchievements(items: Achievement[]): void {
  write(KEYS.achievements, items)
}

export function loadActiveSessionId(): string | null {
  return localStorage.getItem(KEYS.activeId)
}

export function saveActiveSessionId(id: string | null): void {
  if (id) localStorage.setItem(KEYS.activeId, id)
  else localStorage.removeItem(KEYS.activeId)
}
