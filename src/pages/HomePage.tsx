import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Clock,
  Contrast,
  Eye,
  FileText,
  Keyboard,
  MonitorSmartphone,
  Move,
  Sparkles,
  Type,
  Upload,
  Wrench,
  Zap,
  ZoomIn,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FEATURES } from '../data/features'
import { LESSONS } from '../data/learning'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { MagneticButton } from '../components/animations/MagneticButton'
import { ScrollReveal, SlideUp } from '../components/animations/Motion'
import { AnimatedCounter } from '../components/animations/AnimatedCounter'
import { ScoreRing } from '../components/charts/ScoreRing'

// ── Score card data ───────────────────────────────────────────────────────────
const SCORE_CATEGORIES = [
  { label: 'Contrast',    score: 92, color: 'from-violet-500 to-violet-400' },
  { label: 'Keyboard',    score: 88, color: 'from-cyan-500 to-cyan-400'    },
  { label: 'Typography',  score: 84, color: 'from-fuchsia-500 to-pink-400' },
  { label: 'Motion',      score: 79, color: 'from-indigo-500 to-violet-400' },
  { label: 'Responsive',  score: 91, color: 'from-teal-500 to-cyan-400'    },
]

// ── Animated bar for score card ───────────────────────────────────────────────
function ScoreBar({
  label,
  score,
  color,
  delay,
}: {
  label: string
  score: number
  color: string
  delay: number
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })

  return (
    <div ref={ref} className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="font-semibold tabular-nums">
          <AnimatedCounter value={score} />
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={inView ? { width: `${score}%` } : { width: 0 }}
          transition={{
            duration: reduce ? 0.01 : 0.9,
            delay: reduce ? 0 : delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
    </div>
  )
}

// ── Pulse ring behind the score ring ─────────────────────────────────────────
function PulseRings() {
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-violet-500/20"
          style={{ width: 168 + i * 52, height: 168 + i * 52 }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.15, 0.5] }}
          transition={{ duration: 3.5, delay: i * 1.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

// ── Floating score badge ──────────────────────────────────────────────────────
function FloatingBadge({
  value,
  label,
  color,
  className,
  delay,
}: {
  value: number
  label: string
  color: string
  className?: string
  delay: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={`glass absolute flex items-center gap-2 rounded-2xl px-3 py-2 text-xs shadow-lg ${className ?? ''}`}
      initial={reduce ? false : { opacity: 0, scale: 0.8, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${color}`} />
      <span className="text-[var(--muted)]">{label}</span>
      <span className="font-semibold">{value}</span>
    </motion.div>
  )
}

// ── Feature icon map ──────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ReactNode> = {
  vision:     <Eye className="h-5 w-5" />,
  contrast:   <Contrast className="h-5 w-5" />,
  keyboard:   <Keyboard className="h-5 w-5" />,
  motion:     <Move className="h-5 w-5" />,
  type:       <Type className="h-5 w-5" />,
  responsive: <MonitorSmartphone className="h-5 w-5" />,
  score:      <Sparkles className="h-5 w-5" />,
  fixes:      <Zap className="h-5 w-5" />,
}

const FEATURE_COLORS: Record<string, { from: string; glow: string }> = {
  vision:     { from: 'from-violet-500/25 to-violet-500/5',  glow: 'rgba(124,92,255,0.35)' },
  contrast:   { from: 'from-cyan-500/25 to-cyan-500/5',     glow: 'rgba(34,211,238,0.35)'  },
  keyboard:   { from: 'from-teal-500/25 to-teal-500/5',     glow: 'rgba(20,184,166,0.35)'  },
  motion:     { from: 'from-fuchsia-500/25 to-fuchsia-500/5', glow: 'rgba(217,70,239,0.35)' },
  type:       { from: 'from-indigo-500/25 to-indigo-500/5', glow: 'rgba(99,102,241,0.35)'  },
  responsive: { from: 'from-sky-500/25 to-sky-500/5',       glow: 'rgba(14,165,233,0.35)'  },
  score:      { from: 'from-violet-500/25 to-cyan-500/5',   glow: 'rgba(124,92,255,0.35)'  },
  fixes:      { from: 'from-amber-500/25 to-amber-500/5',   glow: 'rgba(245,158,11,0.35)'  },
}

// ── Interactive feature card ──────────────────────────────────────────────────
function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof FEATURES)[number]
  index: number
}) {
  const reduce = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)

  // Spotlight: tracks mouse position within the card
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const spotX = useSpring(mouseX, { stiffness: 200, damping: 20 })
  const spotY = useSpring(mouseY, { stiffness: 200, damping: 20 })

  // Derived spotlight gradient — hoisted here so it obeys Rules of Hooks
  const spotlightBg = useTransform(
    [spotX, spotY],
    ([x, y]: number[]) =>
      `radial-gradient(200px circle at ${x}px ${y}px, rgba(255,255,255,0.07), transparent 80%)`,
  )

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  const colors = FEATURE_COLORS[feature.id] ?? FEATURE_COLORS.vision
  const icon = ICON_MAP[feature.id]

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative overflow-hidden rounded-3xl border border-white/8 bg-[var(--card)] p-6 backdrop-blur-lg transition-colors"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : {
        y: -8,
        borderColor: 'rgba(255,255,255,0.18)',
        transition: { type: 'spring', stiffness: 280, damping: 22 },
      }}
      style={reduce ? undefined : {
        boxShadow: hovered
          ? `0 20px 60px ${colors.glow}, 0 0 0 1px rgba(255,255,255,0.06)`
          : '0 4px 24px rgba(0,0,0,0.15)',
      }}
    >
      {/* Mouse-tracking spotlight */}
      {!reduce && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlightBg }}
        />
      )}

      {/* Gradient background that reveals on hover */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br ${colors.from} opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
      />

      {/* Animated border gradient */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(135deg, ${colors.glow} 0%, transparent 50%)`,
          maskImage: 'linear-gradient(#fff 0 0)',
          WebkitMaskImage: 'linear-gradient(#fff 0 0)',
          padding: '1px',
          borderRadius: '1.5rem',
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Icon */}
        <motion.div
          className={`mb-5 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${colors.from} text-white ring-1 ring-white/10`}
          whileHover={reduce ? undefined : { rotate: [0, -8, 8, -4, 0], scale: 1.15 }}
          transition={{ duration: 0.5 }}
        >
          {icon}
        </motion.div>

        <h3 className="font-semibold text-[var(--text)] transition-colors group-hover:text-white">
          {feature.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] transition-colors group-hover:text-[var(--text)]/80">
          {feature.description}
        </p>
      </div>
    </motion.div>
  )
}

// ── How It Works — 4-step data ────────────────────────────────────────────────
const STEPS = [
  {
    id: 'upload',
    number: '01',
    label: 'Upload',
    icon: <Upload className="h-6 w-6" />,
    tagline: 'Bring your interface in',
    description:
      'Drop a screenshot of any UI or launch the built-in interactive demo. JPEG, PNG, and WebP are all supported — no account required.',
    bullets: ['PNG / JPEG / WebP', 'Interactive demo available', 'Instant processing'],
    color: 'from-violet-500 to-violet-400',
    glow: 'rgba(124,92,255,0.4)',
    ring: 'ring-violet-500/30',
    badge: 'bg-violet-500/15 text-violet-300',
  },
  {
    id: 'analyse',
    number: '02',
    label: 'Analyse',
    icon: <ZoomIn className="h-6 w-6" />,
    tagline: 'Seven checks, one pass',
    description:
      'AccessiUI runs colour-vision simulation, contrast ratios, keyboard order, motion risk, typography scale, and responsive layout — all on-device.',
    bullets: ['WCAG 2.2 contrast ratios', 'Motion & vision simulation', 'Zero data sent to servers'],
    color: 'from-cyan-500 to-cyan-400',
    glow: 'rgba(34,211,238,0.4)',
    ring: 'ring-cyan-500/30',
    badge: 'bg-cyan-500/15 text-cyan-300',
  },
  {
    id: 'fix',
    number: '03',
    label: 'Fix',
    icon: <Wrench className="h-6 w-6" />,
    tagline: 'Concrete remediations, not guesses',
    description:
      'Every flagged issue comes with a specific fix: a CSS snippet, a colour swap, a focus-ring rule, or a motion override — mapped to the WCAG criterion it satisfies.',
    bullets: ['Copy-ready CSS fixes', 'WCAG criterion mapping', 'Critical / warning / pass tiers'],
    color: 'from-fuchsia-500 to-pink-400',
    glow: 'rgba(217,70,239,0.4)',
    ring: 'ring-fuchsia-500/30',
    badge: 'bg-fuchsia-500/15 text-fuchsia-300',
  },
  {
    id: 'report',
    number: '04',
    label: 'Report',
    icon: <FileText className="h-6 w-6" />,
    tagline: 'Export and share your results',
    description:
      'Generate a PDF report with before/after scores, issue details, and fix summaries. Share it with your team or attach it to your dissertation appendix.',
    bullets: ['PDF export', 'Before / after score delta', 'Full issue audit trail'],
    color: 'from-teal-500 to-cyan-400',
    glow: 'rgba(20,184,166,0.4)',
    ring: 'ring-teal-500/30',
    badge: 'bg-teal-500/15 text-teal-300',
  },
] as const

type StepId = (typeof STEPS)[number]['id']

// ── How It Works section ──────────────────────────────────────────────────────
function HowItWorks() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<StepId>('upload')
  const activeStep = STEPS.find((s) => s.id === active) ?? STEPS[0]
  const activeIndex = STEPS.findIndex((s) => s.id === active)

  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14">
      {/* Heading */}
      <ScrollReveal>
        <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">The process</p>
        <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
          How it <span className="gradient-text">works</span>
        </h2>
        <p className="mt-3 max-w-lg text-[var(--muted)]">
          Four steps from raw screenshot to a shareable accessibility report.
        </p>
      </ScrollReveal>

      <div className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">

        {/* ── Left: step selector ── */}
        <div className="relative flex flex-col gap-0 lg:w-72 lg:shrink-0">

          {/* Vertical progress track */}
          <div className="absolute left-[22px] top-8 hidden h-[calc(100%-4rem)] w-px bg-white/8 lg:block" aria-hidden="true" />
          <motion.div
            className="absolute left-[22px] top-8 hidden w-px origin-top bg-gradient-to-b from-violet-500 via-cyan-400 to-teal-400 lg:block"
            style={{ height: 'calc(100% - 4rem)' }}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: (activeIndex + 1) / STEPS.length }}
            viewport={{ once: false }}
            transition={{ duration: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          />

          {STEPS.map((step, i) => {
            const isActive = step.id === active
            const isPast = i < activeIndex
            return (
              <motion.button
                key={step.id}
                type="button"
                onClick={() => setActive(step.id)}
                className="group relative flex items-center gap-4 rounded-2xl px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                whileHover={reduce ? undefined : { x: 4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                aria-pressed={isActive}
              >
                {/* Node circle */}
                <motion.div
                  className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 text-white transition-colors ${
                    isActive
                      ? `border-transparent bg-gradient-to-br ${step.color} shadow-lg`
                      : isPast
                      ? 'border-white/20 bg-white/10 text-[var(--muted)]'
                      : 'border-white/10 bg-white/5 text-[var(--muted)]'
                  }`}
                  animate={
                    isActive && !reduce
                      ? { boxShadow: [`0 0 0px ${step.glow}`, `0 0 18px ${step.glow}`, `0 0 0px ${step.glow}`] }
                      : { boxShadow: '0 0 0px transparent' }
                  }
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="text-xs font-bold">{step.number}</span>
                </motion.div>

                {/* Label */}
                <div>
                  <p className={`text-sm font-semibold transition-colors ${isActive ? 'text-[var(--text)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'}`}>
                    {step.label}
                  </p>
                  <p className={`mt-0.5 text-xs transition-colors ${isActive ? 'text-[var(--muted)]' : 'text-[var(--muted)]/60'}`}>
                    {step.tagline}
                  </p>
                </div>

                {/* Active indicator pill */}
                {isActive && (
                  <motion.div
                    layoutId="step-pill"
                    className="absolute inset-0 rounded-2xl bg-white/5 ring-1 ring-white/10"
                    transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                  />
                )}
              </motion.button>
            )
          })}
        </div>

        {/* ── Right: detail panel ── */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-3xl border border-white/8 bg-[var(--card)] p-8 backdrop-blur-lg shadow-2xl"
              style={reduce ? undefined : {
                boxShadow: `0 24px 80px ${activeStep.glow.replace('0.4', '0.18')}`,
              }}
            >
              {/* Ambient glow blob */}
              {!reduce && (
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl"
                  style={{ background: activeStep.glow.replace('0.4', '0.25') }}
                  aria-hidden="true"
                />
              )}

              {/* Scan line */}
              {!reduce && (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  style={{ animation: 'scan 3.5s ease-in-out infinite' }}
                  aria-hidden="true"
                />
              )}

              <div className="relative z-10">
                {/* Step badge + icon */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${activeStep.color} text-white shadow-lg`}
                      initial={reduce ? false : { rotate: -12, scale: 0.8 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      {activeStep.icon}
                    </motion.div>
                    <div>
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${activeStep.badge}`}>
                        Step {activeStep.number}
                      </span>
                      <h3 className="mt-1 text-2xl font-semibold">{activeStep.label}</h3>
                    </div>
                  </div>

                  {/* Step dots nav */}
                  <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                    {STEPS.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActive(s.id)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          s.id === active ? 'w-6 bg-white' : 'w-1.5 bg-white/25 hover:bg-white/50'
                        }`}
                        aria-label={`Go to step ${i + 1}: ${s.label}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Tagline */}
                <p className="mt-5 text-lg font-medium text-[var(--text)]">{activeStep.tagline}</p>

                {/* Description */}
                <p className="mt-2 leading-relaxed text-[var(--muted)]">{activeStep.description}</p>

                {/* Bullet list */}
                <ul className="mt-6 space-y-2">
                  {activeStep.bullets.map((b, i) => (
                    <motion.li
                      key={b}
                      className="flex items-center gap-2.5 text-sm"
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduce ? 0 : 0.12 + i * 0.07, duration: 0.3 }}
                    >
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${activeStep.color} text-white`}>
                        <svg width="8" height="7" viewBox="0 0 8 7" fill="none" aria-hidden="true">
                          <path d="M1 3.5L3 5.5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span className="text-[var(--muted)]">{b}</span>
                    </motion.li>
                  ))}
                </ul>

                {/* CTA row */}
                <div className="mt-8 flex items-center justify-between border-t border-white/8 pt-6">
                  <div className="flex gap-1">
                    {STEPS.map((s, i) => (
                      <span
                        key={s.id}
                        className={`block h-0.5 w-8 rounded-full transition-all duration-300 ${i <= activeIndex ? `bg-gradient-to-r ${activeStep.color}` : 'bg-white/12'}`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() => setActive(STEPS[activeIndex - 1].id)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-[var(--muted)] transition hover:border-white/25 hover:text-[var(--text)] disabled:opacity-30"
                      aria-label="Previous step"
                    >
                      <ArrowRight className="h-4 w-4 rotate-180" />
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex === STEPS.length - 1}
                      onClick={() => setActive(STEPS[activeIndex + 1].id)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-[var(--muted)] transition hover:border-white/25 hover:text-[var(--text)] disabled:opacity-30"
                      aria-label="Next step"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

// ── Learning section component ───────────────────────────────────────────────
const LEVEL_ORDER = ['Foundation', 'Practical', 'Advanced'] as const
type Level = (typeof LEVEL_ORDER)[number]

const LEVEL_COLORS: Record<Level, { badge: string; bar: string; glow: string }> = {
  Foundation: { badge: 'bg-violet-500/15 text-violet-300',   bar: 'from-violet-500 to-violet-400',  glow: 'rgba(124,92,255,0.25)'  },
  Practical:  { badge: 'bg-cyan-500/15 text-cyan-300',       bar: 'from-cyan-500 to-cyan-400',      glow: 'rgba(34,211,238,0.25)'  },
  Advanced:   { badge: 'bg-fuchsia-500/15 text-fuchsia-300', bar: 'from-fuchsia-500 to-pink-400',   glow: 'rgba(217,70,239,0.25)'  },
}

function LearningSection() {
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState<Level | 'All'>('All')

  const visible = filter === 'All'
    ? LESSONS
    : LESSONS.filter((l) => l.level === filter)

  return (
    <div className="mt-10">
      {/* Filter tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter lessons by level">
        {(['All', ...LEVEL_ORDER] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            role="tab"
            aria-selected={filter === lvl}
            onClick={() => setFilter(lvl)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
              filter === lvl
                ? 'bg-gradient-to-r from-violet-500 to-cyan-400 text-slate-950 shadow-md shadow-violet-500/25'
                : 'border border-white/10 text-[var(--muted)] hover:border-white/25 hover:text-[var(--text)]'
            }`}
          >
            {lvl}
          </button>
        ))}
        <span className="ml-auto text-xs text-[var(--muted)]">
          {visible.length} lesson{visible.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Cards grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((lesson, i) => {
            const lc = LEVEL_COLORS[lesson.level]
            return (
              <motion.div
                key={lesson.slug}
                layout
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: reduce ? 0 : i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="group relative overflow-hidden rounded-2xl border border-white/8 bg-[var(--card)] p-5 backdrop-blur-lg transition-transform duration-300 hover:-translate-y-1"
              >
                {/* Hover gradient wash */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: `linear-gradient(135deg, ${lc.glow} 0%, transparent 60%)` }}
                />

                <div className="relative z-10">
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-2">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${lc.badge}`}>
                      {lesson.level}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                      <Clock className="h-3 w-3" />
                      {lesson.minutes} min
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-3 text-base font-semibold leading-snug transition-colors group-hover:text-white">
                    {lesson.title}
                  </h3>

                  {/* Summary */}
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                    {lesson.summary}
                  </p>

                  {/* Progress bar — fills on hover */}
                  <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-white/8">
                    <div className={`h-full w-0 rounded-full bg-gradient-to-r ${lc.bar} transition-all duration-500 group-hover:w-full`} />
                  </div>

                  {/* Read link */}
                  <Link
                    to={`/learning/${lesson.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] transition-all duration-200 group-hover:gap-2.5 group-hover:text-cyan-300"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Read lesson
                    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* CTA to full learning page */}
      <div className="mt-10 text-center">
        <Link
          to="/learning"
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-[var(--muted)] transition hover:border-cyan-300/40 hover:text-[var(--text)]"
        >
          View all {LESSONS.length} lessons
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  )
}

export function HomePage() {
  const reduce = useReducedMotion()

  // Consume a pending scroll target set by Navbar when navigating from another route
  useEffect(() => {
    const target = sessionStorage.getItem('scrollTo')
    if (!target) return
    sessionStorage.removeItem('scrollTo')
    // Small delay so the page has rendered before we try to scroll
    const t = setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    }, 120)
    return () => clearTimeout(t)
  }, [reduce])

  return (
    <div>
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-6xl px-4 pb-14 pt-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Left — headline + CTAs */}
          <div>
            <SlideUp delay={0.22}>
              <h1 className="mt-6 text-4xl font-semibold leading-[1.08] sm:text-5xl xl:text-6xl">
                Build Better.
                <br />
                Design Smarter.
                <br />
                Make Every Interface{' '}
                <span className="gradient-text">Accessible.</span>
              </h1>
            </SlideUp>

            <SlideUp delay={0.34}>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                AccessiUI is a frontend accessibility and UX testing platform: simulate
                color vision, measure contrast, walk keyboard order, and score
                interfaces — with honest limits on what a screenshot can prove.
              </p>
            </SlideUp>

            <SlideUp delay={0.46}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/test/new">
                  <MagneticButton className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-violet-500/30 transition hover:scale-[1.04] hover:shadow-cyan-400/30">
                    Upload UI
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </MagneticButton>
                </Link>
                <Link to="/test/new?demo=1">
                  <MagneticButton className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold transition hover:scale-[1.04] hover:border-cyan-300/50">
                    Try Demo
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </MagneticButton>
                </Link>
              </div>
            </SlideUp>

            {/* Stats row */}
            <SlideUp delay={0.58}>
              <div className="mt-10 flex flex-wrap gap-6 border-t border-white/8 pt-8">
                {[
                  { value: '8+', label: 'Test categories'  },
                  { value: '100',  label: 'Max score'      },
                  { value: 'WCAG', label: '2.2 compliant'  },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-2xl font-semibold text-white">{s.value}</p>
                    <p className="text-xs text-[var(--muted)]">{s.label}</p>
                  </div>
                ))}
              </div>
            </SlideUp>
          </div>

          {/* Right — animated score card */}
          <motion.div
            className="relative flex justify-center"
            initial={reduce ? false : { opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: reduce ? 0 : 0.5, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Ambient glow behind the card */}
            {!reduce && (
              <div className="pointer-events-none absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-violet-500/20 via-cyan-400/10 to-fuchsia-500/15 blur-3xl" aria-hidden="true" />
            )}

            {/* Main card */}
            <div className="glass relative w-full max-w-md overflow-hidden rounded-[2rem] p-7 shadow-2xl">
              {/* Shimmer scan line */}
              {!reduce && (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
                  style={{ animation: 'scan 4s ease-in-out 1.2s infinite' }}
                  aria-hidden="true"
                />
              )}

              {/* Header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Overall Score</p>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">AccessiUI Analysis</p>
                </div>
                <motion.div
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/30"
                  animate={reduce ? undefined : { rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Sparkles className="h-4 w-4 text-white" />
                </motion.div>
              </div>

              {/* Score ring + floating badges */}
              <div className="relative mb-8 flex justify-center">
                <PulseRings />
                <ScoreRing value={87} size={172} />

                {/* Floating badges */}
                <FloatingBadge
                  value={92} label="Contrast" color="from-violet-500 to-violet-400"
                  className="-right-2 -top-2" delay={1.0}
                />
                <FloatingBadge
                  value={91} label="Responsive" color="from-teal-500 to-cyan-400"
                  className="-left-2 bottom-4" delay={1.2}
                />
                <FloatingBadge
                  value={79} label="Motion" color="from-indigo-500 to-violet-400"
                  className="-right-4 bottom-0" delay={1.4}
                />
              </div>

              {/* Category bars */}
              <div className="space-y-3">
                {SCORE_CATEGORIES.map((cat, i) => (
                  <ScoreBar
                    key={cat.label}
                    label={cat.label}
                    score={cat.score}
                    color={cat.color}
                    delay={0.9 + i * 0.1}
                  />
                ))}
              </div>

              {/* Footer status */}
              <motion.div
                className="mt-6 flex items-center justify-between rounded-xl border border-white/8 bg-white/4 px-4 py-3"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 1.6 }}
              >
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                  </span>
                  3 issues detected
                </div>
                <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
                  AA Compliant
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────────────────── */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14">
        <ScrollReveal>
          <div className="mb-3">
            <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">What's inside</p>
          </div>
          <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">
            Everything You Need to Build{' '}
            <span className="gradient-text">Accessible</span> Interfaces
          </h2>
          <p className="mt-4 max-w-xl text-[var(--muted)]">
            Eight specialised tools, one unified score. Each module runs independently
            so you can drill into exactly what matters.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.id} feature={feature} index={i} />
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <HowItWorks />

      {/* ── LEARNING ──────────────────────────────────────────────────────── */}
      <section id="learning" className="mx-auto max-w-6xl px-4 py-14">
        <ScrollReveal>
          <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Learning hub</p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
            Learn accessibility <span className="gradient-text">with intent</span>
          </h2>
          <p className="mt-3 max-w-xl text-[var(--muted)]">
            Short, focused lessons mapped directly to WCAG 2.2 criteria. Read one,
            then test what you learned in the lab.
          </p>
        </ScrollReveal>

        {/* Level filter tabs */}
        <LearningSection />
      </section>

      {/* ── HONEST FOOTER NOTE ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <ScrollReveal>
          <div className="glass rounded-3xl p-8">
            <h2 className="text-2xl font-semibold">Honest about screenshots</h2>
            <p className="mt-3 max-w-3xl text-[var(--muted)]">
              Screenshot-based analysis provides visual accessibility insights. For complete
              accessibility validation, DOM testing and manual testing with assistive
              technologies are recommended. AccessiUI never pretends a PNG can prove
              keyboard access, ARIA, or screen reader behavior.
            </p>
          </div>
        </ScrollReveal>
      </section>
    </div>
  )
}
