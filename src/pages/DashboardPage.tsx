import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Contrast,
  Eye,
  FileText,
  ImageIcon,
  Info,
  Keyboard,
  MonitorSmartphone,
  Move,
  Plus,
  Sparkles,
  TrendingUp,
  Type,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { AnimatedCounter } from '../components/animations/AnimatedCounter'
import { ScoreRing } from '../components/charts/ScoreRing'
import type { AccessibilityIssue, CategoryScores, IssueSeverity } from '../types'

// ── Helpers ───────────────────────────────────────────────────────────────────
const CATEGORY_META: Record<
  keyof CategoryScores,
  { label: string; icon: React.ReactNode; gradient: string; glow: string }
> = {
  contrast:   { label: 'Contrast',   icon: <Contrast className="h-4 w-4" />,          gradient: 'from-violet-500 to-violet-400',  glow: 'rgba(124,92,255,0.3)'  },
  keyboard:   { label: 'Keyboard',   icon: <Keyboard className="h-4 w-4" />,           gradient: 'from-cyan-500 to-cyan-400',      glow: 'rgba(34,211,238,0.3)'  },
  typography: { label: 'Typography', icon: <Type className="h-4 w-4" />,               gradient: 'from-fuchsia-500 to-pink-400',   glow: 'rgba(217,70,239,0.3)'  },
  motion:     { label: 'Motion',     icon: <Move className="h-4 w-4" />,               gradient: 'from-indigo-500 to-violet-400',  glow: 'rgba(99,102,241,0.3)'  },
  responsive: { label: 'Responsive', icon: <MonitorSmartphone className="h-4 w-4" />,  gradient: 'from-teal-500 to-cyan-400',      glow: 'rgba(20,184,166,0.3)'  },
}

const SEVERITY_META: Record<
  IssueSeverity,
  { label: string; icon: React.ReactNode; ring: string; badge: string; order: number }
> = {
  critical: { label: 'Critical', icon: <XCircle className="h-4 w-4" />,        ring: 'border-rose-500/40',   badge: 'bg-rose-500/15 text-rose-300',    order: 0 },
  warning:  { label: 'Warning',  icon: <AlertTriangle className="h-4 w-4" />,   ring: 'border-amber-500/40',  badge: 'bg-amber-500/15 text-amber-300',  order: 1 },
  info:     { label: 'Info',     icon: <Info className="h-4 w-4" />,            ring: 'border-blue-500/40',   badge: 'bg-blue-500/15 text-blue-300',    order: 2 },
  pass:     { label: 'Pass',     icon: <CheckCircle2 className="h-4 w-4" />,    ring: 'border-emerald-500/40', badge: 'bg-emerald-500/15 text-emerald-300', order: 3 },
}

function scoreColor(v: number) {
  if (v >= 80) return 'text-emerald-400'
  if (v >= 60) return 'text-amber-400'
  return 'text-rose-400'
}

function scoreLabel(v: number) {
  if (v >= 85) return 'Excellent'
  if (v >= 70) return 'Good'
  if (v >= 55) return 'Needs work'
  return 'Poor'
}

// ── Category score bar ────────────────────────────────────────────────────────
function CategoryBar({
  catKey,
  value,
  delay,
}: {
  catKey: keyof CategoryScores
  value: number
  delay: number
}) {
  const reduce = useReducedMotion()
  const meta = CATEGORY_META[catKey]

  return (
    <motion.div
      className="group flex items-center gap-4"
      initial={reduce ? false : { opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Icon */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${meta.gradient} text-white`}
      >
        {meta.icon}
      </div>

      {/* Bar + label */}
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text)]">{meta.label}</span>
          <span className={`tabular-nums font-semibold ${scoreColor(value)}`}>
            <AnimatedCounter value={value} />
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/8">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${meta.gradient}`}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: reduce ? 0.01 : 0.9, delay: reduce ? 0 : delay + 0.1, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  )
}

// ── Issue card ────────────────────────────────────────────────────────────────
function IssueCard({ issue, index }: { issue: AccessibilityIssue; index: number }) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const meta = SEVERITY_META[issue.severity]

  return (
    <motion.div
      className={`overflow-hidden rounded-2xl border bg-[var(--card)] backdrop-blur-sm ${meta.ring}`}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        className="flex w-full items-start gap-3 p-4 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {/* Severity icon */}
        <span className={`mt-0.5 shrink-0 ${meta.badge.split(' ')[1]}`}>{meta.icon}</span>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${meta.badge}`}>
              {meta.label}
            </span>
            {issue.wcag && (
              <span className="rounded-full bg-white/8 px-2 py-0.5 text-xs text-[var(--muted)]">
                {issue.wcag}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-medium leading-snug text-[var(--text)]">{issue.title}</p>
        </div>

        <span className="shrink-0 text-[var(--muted)] transition-transform duration-200">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {/* Expanded detail */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="border-t border-white/8 px-4 pb-4 pt-3 space-y-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Description</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text)]/80">{issue.description}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[var(--muted)]">How to fix</p>
                <p className="mt-1 text-sm leading-relaxed text-cyan-200/90">{issue.suggestion}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-24 text-center"
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 ring-1 ring-white/10"
        animate={reduce ? undefined : { rotate: [0, 6, -6, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles className="h-9 w-9 text-violet-400" />
      </motion.div>
      <h2 className="mt-6 text-2xl font-semibold">No tests yet</h2>
      <p className="mt-2 max-w-sm text-[var(--muted)]">
        Upload a UI screenshot or run the interactive demo to get your first accessibility score.
      </p>
      <Link
        to="/test/new"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-violet-500/25 transition hover:brightness-110"
      >
        <Plus className="h-4 w-4" />
        Start your first test
      </Link>
    </motion.div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const { sessions, activeSession } = useApp()
  const reduce = useReducedMotion()
  const latest = activeSession ?? sessions[0] ?? null

  // Sort issues: critical → warning → info → pass
  const sortedIssues = latest
    ? [...latest.issues].sort(
        (a, b) => SEVERITY_META[a.severity].order - SEVERITY_META[b.severity].order,
      )
    : []

  const criticalCount = sortedIssues.filter((i) => i.severity === 'critical').length
  const warningCount  = sortedIssues.filter((i) => i.severity === 'warning').length
  const passCount     = sortedIssues.filter((i) => i.severity === 'pass').length

  if (!latest) return <EmptyState />

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">

      {/* ── Page header ── */}
      <motion.div
        className="flex flex-wrap items-start justify-between gap-4"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{latest.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {new Date(latest.createdAt).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {latest.source === 'demo' ? 'Interactive demo' : 'Screenshot upload'}
            </span>
          </div>
        </div>

        <Link
          to="/test/new"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-violet-500/25 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          New test
        </Link>
      </motion.div>

      {/* ── Top row: score ring + category bars + image preview ── */}
      <div className="mt-8 grid gap-5 lg:grid-cols-[auto_1fr_auto]">

        {/* Score ring */}
        <motion.div
          className="relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border border-white/8 bg-[var(--card)] px-8 py-8 backdrop-blur-lg"
          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ boxShadow: '0 20px 60px rgba(124,92,255,0.15)' }}
        >
          {/* Ambient glow */}
          {!reduce && (
            <div className="pointer-events-none absolute -top-8 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
          )}
          <div className="relative">
            <ScoreRing value={latest.scores.overall} size={160} />
            {/* Pulse rings */}
            {!reduce && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                {[0, 1].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full border border-violet-500/15"
                    style={{ width: 160 + i * 44, height: 160 + i * 44 }}
                    animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.1, 0.5] }}
                    transition={{ duration: 3, delay: i * 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Grade label */}
          <div className="text-center">
            <p className={`text-lg font-semibold ${scoreColor(latest.scores.overall)}`}>
              {scoreLabel(latest.scores.overall)}
            </p>
            <p className="text-xs text-[var(--muted)]">Overall accessibility</p>
          </div>
        </motion.div>

        {/* Category bars */}
        <motion.div
          className="overflow-hidden rounded-3xl border border-white/8 bg-[var(--card)] p-6 backdrop-blur-lg"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-5 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">Category scores</h2>
          </div>
          <div className="space-y-4">
            {(Object.keys(CATEGORY_META) as (keyof CategoryScores)[]).map((key, i) => (
              <CategoryBar
                key={key}
                catKey={key}
                value={latest.scores[key]}
                delay={0.15 + i * 0.07}
              />
            ))}
          </div>
        </motion.div>

        {/* Image preview / source info */}
        <motion.div
          className="overflow-hidden rounded-3xl border border-white/8 bg-[var(--card)] backdrop-blur-lg lg:w-52"
          initial={reduce ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {latest.imageDataUrl ? (
            <img
              src={latest.imageDataUrl}
              alt="Analysed interface screenshot"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15">
                <Eye className="h-5 w-5 text-violet-400" />
              </div>
              <p className="text-xs text-[var(--muted)]">Interactive demo — no screenshot</p>
            </div>
          )}
          {!latest.imageDataUrl && (
            <div className="border-t border-white/8 p-4">
              <p className="text-xs font-medium text-[var(--muted)]">Source</p>
              <p className="mt-0.5 text-sm font-semibold">Northwind Demo</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Issue summary pills ── */}
      <motion.div
        className="mt-5 flex flex-wrap gap-3"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        {[
          { count: criticalCount, label: 'Critical', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30', icon: <XCircle className="h-3.5 w-3.5" /> },
          { count: warningCount,  label: 'Warnings', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
          { count: passCount,     label: 'Passing',  badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
        ].map(({ count, label, badge, icon }) => (
          <div
            key={label}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${badge}`}
          >
            {icon}
            <span className="tabular-nums font-semibold">{count}</span>
            {label}
          </div>
        ))}
      </motion.div>

      {/* ── Issues list ── */}
      <motion.div
        className="mt-8"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.35 }}
      >
        <div className="mb-4 flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
            Findings — {sortedIssues.length} issue{sortedIssues.length !== 1 ? 's' : ''}
          </h2>
        </div>

        <div className="space-y-3">
          {sortedIssues.map((issue, i) => (
            <IssueCard key={issue.id} issue={issue} index={i} />
          ))}
        </div>
      </motion.div>

      {/* ── Past tests ── */}
      {sessions.length > 1 && (
        <motion.div
          className="mt-12"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.45 }}
        >
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
            Previous tests
          </h2>
          <div className="space-y-2">
            {sessions.slice(0, 6).map((session, i) => {
              const isLatest = session.id === latest.id
              return (
                <motion.div
                  key={session.id}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition-colors ${
                    isLatest
                      ? 'border-violet-500/40 bg-violet-500/8'
                      : 'border-white/8 bg-white/3 hover:border-white/15'
                  }`}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 + i * 0.04 }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-2 w-2 shrink-0 rounded-full ${scoreColor(session.scores.overall).replace('text-', 'bg-')}`} />
                    <span className="truncate text-sm font-medium">{session.name}</span>
                    {isLatest && (
                      <span className="shrink-0 rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-300">
                        Latest
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-sm font-semibold tabular-nums ${scoreColor(session.scores.overall)}`}>
                      {session.scores.overall}
                    </span>
                    <Link
                      to={`/report/${session.id}`}
                      className="flex items-center gap-1 text-xs text-[var(--muted)] transition hover:text-cyan-300"
                    >
                      Report <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}
