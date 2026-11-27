import { motion } from 'framer-motion'
import { useId } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { AnimatedCounter } from '../animations/AnimatedCounter'

export function ScoreRing({
  value,
  size = 168,
  label = 'Accessibility Score',
}: {
  value: number
  size?: number
  label?: string
}) {
  const reduce = useReducedMotion()
  const gid = useId().replace(/:/g, '')
  const r = 62
  const c = 2 * Math.PI * r
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke="currentColor" className="text-white/10" strokeWidth="12" />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: reduce ? offset : offset }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0.01 : 1.1, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C5CFF" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="text-4xl font-semibold leading-none">
          <AnimatedCounter value={value} />
        </p>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          <span className="font-medium text-[var(--text)]">/ 100</span>
        </p>
        <p className="mt-2 max-w-[100px] text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
          {label}
        </p>
      </div>
    </div>
  )
}
