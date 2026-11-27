import { ACHIEVEMENT_CATALOG } from '../data/achievements'
import type { Achievement, TestSession } from '../types'

export function evaluateAchievements(
  sessions: TestSession[],
  current: Achievement[],
): Achievement[] {
  const unlocked = new Map(current.map((a) => [a.id, a]))
  const now = new Date().toISOString()

  const unlock = (id: string) => {
    if (!unlocked.has(id)) {
      const meta = ACHIEVEMENT_CATALOG.find((a) => a.id === id)
      if (meta) unlocked.set(id, { ...meta, unlockedAt: now })
    }
  }

  if (sessions.length >= 1) unlock('first-test')
  if (sessions.some((s) => s.contrastChecks.length > 0 || s.scores.contrast > 0)) unlock('contrast-explorer')
  if (sessions.some((s) => s.keyboardCompleted)) unlock('keyboard-tester')
  if (sessions.some((s) => s.motionPreference === 'reduced')) unlock('motion-detective')
  if (sessions.some((s) => s.scores.overall >= 85)) unlock('accessibility-pro')
  if (sessions.length >= 3) unlock('repeat-tester')

  return [...unlocked.values()]
}
