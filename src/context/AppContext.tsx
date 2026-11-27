import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Achievement, AppSettings, TestSession, ThemeMode } from '../types'
import { evaluateAchievements } from '../utils/achievements'
import {
  loadAchievements,
  loadActiveSessionId,
  loadSessions,
  loadSettings,
  loadTheme,
  saveAchievements,
  saveActiveSessionId,
  saveSessions,
  saveSettings,
  saveTheme,
} from '../utils/storage'

interface AppContextValue {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void
  sessions: TestSession[]
  activeSession: TestSession | null
  setActiveSessionId: (id: string | null) => void
  upsertSession: (session: TestSession) => void
  deleteSession: (id: string) => void
  achievements: Achievement[]
  newlyUnlocked: Achievement[]
  clearNewlyUnlocked: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadTheme())
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [sessions, setSessions] = useState<TestSession[]>(() => loadSessions())
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveSessionId())
  const [achievements, setAchievements] = useState<Achievement[]>(() => loadAchievements())
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement[]>([])

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next)
    saveTheme(next)
    document.documentElement.dataset.theme = next
  }, [])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const setActiveSessionId = useCallback((id: string | null) => {
    setActiveId(id)
    saveActiveSessionId(id)
  }, [])

  const upsertSession = useCallback((session: TestSession) => {
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === session.id)
      const next = exists ? prev.map((s) => (s.id === session.id ? session : s)) : [session, ...prev]
      saveSessions(next)
      const unlocked = evaluateAchievements(next, loadAchievements())
      const previousIds = new Set(loadAchievements().map((a) => a.id))
      const fresh = unlocked.filter((a) => a.unlockedAt && !previousIds.has(a.id))
      saveAchievements(unlocked)
      setAchievements(unlocked)
      if (fresh.length) setNewlyUnlocked(fresh)
      return next
    })
    setActiveId(session.id)
    saveActiveSessionId(session.id)
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id)
      saveSessions(next)
      return next
    })
    setActiveId((current) => {
      if (current !== id) return current
      saveActiveSessionId(null)
      return null
    })
  }, [])

  const clearNewlyUnlocked = useCallback(() => setNewlyUnlocked([]), [])

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) ?? sessions[0] ?? null,
    [sessions, activeId],
  )

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      settings,
      updateSettings,
      sessions,
      activeSession,
      setActiveSessionId,
      upsertSession,
      deleteSession,
      achievements,
      newlyUnlocked,
      clearNewlyUnlocked,
    }),
    [
      theme,
      setTheme,
      settings,
      updateSettings,
      sessions,
      activeSession,
      setActiveSessionId,
      upsertSession,
      deleteSession,
      achievements,
      newlyUnlocked,
      clearNewlyUnlocked,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
