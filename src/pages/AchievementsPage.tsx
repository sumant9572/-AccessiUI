import { ACHIEVEMENT_CATALOG } from '../data/achievements'
import { GlowCard } from '../components/animations/GlowCard'
import { useApp } from '../context/AppContext'

export function AchievementsPage() {
  const { achievements } = useApp()
  const unlocked = new Map(achievements.map((a) => [a.id, a]))

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Progress</p>
      <h1 className="mt-2 text-4xl font-semibold">Achievements</h1>
      <p className="mt-3 text-[var(--muted)]">Unlocks stay subtle and are stored locally. Reduced motion skips celebration motion.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {ACHIEVEMENT_CATALOG.map((item) => {
          const got = unlocked.get(item.id)
          return (
            <GlowCard key={item.id} className={got ? '' : 'opacity-60'}>
              <p className="text-xs uppercase tracking-widest text-[var(--muted)]">{got ? 'Unlocked' : 'Locked'}</p>
              <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{item.description}</p>
              {got?.unlockedAt && (
                <p className="mt-3 text-xs text-cyan-300">{new Date(got.unlockedAt).toLocaleString()}</p>
              )}
            </GlowCard>
          )
        })}
      </div>
    </div>
  )
}
