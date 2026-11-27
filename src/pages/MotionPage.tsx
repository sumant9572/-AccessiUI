import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { overallScore } from '../utils/contrast'

export function MotionPage() {
  const { activeSession, upsertSession } = useApp()
  const systemReduce = useReducedMotion()
  const [enabled, setEnabled] = useState(true)
  const [reduced, setReduced] = useState(systemReduce)
  const [speed, setSpeed] = useState(1)

  const animate = enabled && !reduced
  const risk = !enabled || reduced ? 'Low' : speed >= 1.5 ? 'High' : speed > 1 ? 'Medium' : 'Low'
  const duration = 1.4 / speed

  const save = () => {
    if (!activeSession) return
    const motion = risk === 'Low' ? 90 : risk === 'Medium' ? 72 : 54
    const scores = { ...activeSession.scores, motion }
    upsertSession({
      ...activeSession,
      motionPreference: reduced ? 'reduced' : 'full',
      scores: { ...scores, overall: overallScore(scores) },
      updatedAt: new Date().toISOString(),
    })
  }

  const riskCopy = useMemo(
    () =>
      risk === 'High'
        ? 'Fast looping motion can trigger vestibular discomfort.'
        : risk === 'Medium'
          ? 'Decorative motion is present. Provide a reduced alternative.'
          : 'Motion is quiet enough for most vestibular profiles.',
    [risk],
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Motion Tester</p>
      <h1 className="mt-2 text-4xl font-semibold">Motion laboratory</h1>
      <p className="mt-3 text-[var(--muted)]">
        Toggle animation, honor reduced motion, and change speed. AccessiUI itself also respects
        prefers-reduced-motion.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <label className="glass flex items-center justify-between rounded-2xl p-4">
          Animation
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        </label>
        <label className="glass flex items-center justify-between rounded-2xl p-4">
          Reduced Motion
          <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
        </label>
        <fieldset className="glass rounded-2xl p-4">
          <legend className="text-sm">Speed</legend>
          <div className="mt-2 flex gap-2">
            {[0.5, 1, 1.5, 2].map((s) => (
              <button
                key={s}
                type="button"
                className={`rounded-full px-3 py-1 text-sm ${speed === s ? 'bg-violet-500 text-white' : 'border border-[var(--line)]'}`}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="glass mt-8 overflow-hidden rounded-3xl p-10">
        <motion.div
          className="mx-auto h-24 w-24 rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-400"
          animate={animate ? { y: [-16, 16, -16], rotate: [0, 8, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration, repeat: animate ? Infinity : 0, ease: 'easeInOut' }}
        />
        <p className="mt-8 text-center text-sm text-[var(--muted)]">Demo tile — should sit still when reduced motion is on.</p>
      </div>

      <div className="mt-6 glass rounded-3xl p-6">
        <p className="text-sm text-[var(--muted)]">Motion Risk</p>
        <p className="text-3xl font-semibold">{risk}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">{riskCopy}</p>
        <button type="button" className="mt-4 rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white" onClick={save}>
          Save motion result
        </button>
      </div>
    </div>
  )
}
