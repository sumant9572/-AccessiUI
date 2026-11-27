import { motion, AnimatePresence } from 'framer-motion'
import { Check, ImagePlus, Sparkles, Upload, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { DEMO_ISSUES, DEMO_SCORES, analyzeScreenshot } from '../utils/analysis'
import { createSessionId, withOverall } from '../utils/contrast'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { TestSession } from '../types'

// ── Analysis stages shown while processing ───────────────────────────────────
const STAGES = [
  'Reading image pixels…',
  'Analysing contrast ratios…',
  'Checking typography scale…',
  'Evaluating responsive layout…',
  'Scoring motion & vision…',
  'Generating accessibility report…',
]

// ── Inline loader (no separate component needed) ──────────────────────────────
function AnalysisProgress({
  previewSrc,
  onComplete,
}: {
  previewSrc?: string
  onComplete: () => void
}) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(0)
  const done = stage >= STAGES.length

  useEffect(() => {
    if (done) {
      const t = window.setTimeout(onComplete, 500)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setStage((s) => s + 1), 600)
    return () => window.clearTimeout(t)
  }, [stage, done, onComplete])

  const progress = Math.round((stage / STAGES.length) * 100)

  return (
    <motion.div
      className="flex flex-col items-center gap-8"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Image preview with scan overlay */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white/4">
        {previewSrc ? (
          <img
            src={previewSrc}
            alt="Interface being analysed"
            className="max-h-64 w-full object-cover"
          />
        ) : (
          <div className="flex h-48 items-center justify-center">
            <Sparkles className="h-10 w-10 text-violet-400 opacity-50" />
          </div>
        )}
        {/* Scan line */}
        {!reduce && !done && (
          <div
            className="pointer-events-none absolute inset-x-0 h-12 bg-gradient-to-b from-cyan-400/0 via-cyan-400/40 to-cyan-400/0"
            style={{ animation: 'scan 1.4s linear infinite' }}
            aria-hidden="true"
          />
        )}
        {/* Done overlay */}
        {done && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-400 text-slate-950"
            >
              <Check className="h-7 w-7" strokeWidth={2.5} />
            </motion.div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md space-y-2">
        <div className="flex justify-between text-xs text-[var(--muted)]">
          <span>{done ? 'Analysis complete' : STAGES[stage] ?? STAGES[STAGES.length - 1]}</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>

        {/* Stage checklist */}
        <ul className="mt-4 space-y-1.5" role="status" aria-live="polite">
          {STAGES.map((s, i) => (
            <li
              key={s}
              className={`flex items-center gap-2 text-xs transition-colors duration-300 ${
                i < stage
                  ? 'text-cyan-300'
                  : i === stage
                  ? 'text-[var(--text)]'
                  : 'text-[var(--muted)]/40'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] transition-colors duration-300 ${
                  i < stage
                    ? 'border-cyan-400 bg-cyan-400/20 text-cyan-300'
                    : i === stage
                    ? 'border-white/40 text-white'
                    : 'border-white/10'
                }`}
              >
                {i < stage ? '✓' : i + 1}
              </span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function NewTestPage() {
  const [params] = useSearchParams()
  const startDemo = params.get('demo') === '1'
  const { upsertSession } = useApp()
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  const [fileUrl, setFileUrl] = useState<string>()
  const [fileName, setFileName] = useState<string>()
  const [running, setRunning] = useState(startDemo)
  const [mode, setMode] = useState<'upload' | 'demo'>(startDemo ? 'demo' : 'upload')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // ── Build session + navigate to dashboard ──────────────────────────────────
  const finish = useCallback(
    async (source: 'upload' | 'demo', image?: string) => {
      const now = new Date().toISOString()
      let session: TestSession

      if (source === 'demo') {
        session = {
          id: createSessionId(),
          name: 'Northwind Checkout Demo',
          createdAt: now,
          updatedAt: now,
          source: 'demo',
          scores: withOverall(DEMO_SCORES),
          issues: DEMO_ISSUES,
          contrastChecks: [],
          notes: '',
          keyboardCompleted: false,
          motionPreference: 'full',
          typographyScale: 100,
          status: 'complete',
        }
      } else {
        const analysis = await analyzeScreenshot(image!)
        session = {
          id: createSessionId(),
          name: fileName ?? 'Uploaded interface',
          createdAt: now,
          updatedAt: now,
          source: 'upload',
          imageDataUrl: image,
          scores: analysis.scores,
          issues: analysis.issues,
          contrastChecks: [],
          notes: '',
          keyboardCompleted: false,
          motionPreference: 'full',
          typographyScale: 100,
          status: 'complete',
        }
      }

      upsertSession(session)
      // Navigate to dashboard — results are shown there
      navigate('/dashboard')
    },
    [navigate, upsertSession, fileName],
  )

  // ── File handler (shared by input + drop) ─────────────────────────────────
  function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setError('Please choose a PNG, JPG, or WebP image.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => {
      setFileUrl(String(reader.result))
      setFileName(file.name.replace(/\.[^.]+$/, ''))
      setMode('upload')
      setRunning(true)
    }
    reader.readAsDataURL(file)
  }

  // ── Drag & drop ────────────────────────────────────────────────────────────
  function onDragOver(e: React.DragEvent) { e.preventDefault(); setDragging(true) }
  function onDragLeave()                  { setDragging(false) }
  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {/* Header */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">New Test</p>
        <h1 className="mt-2 text-4xl font-semibold">
          {running ? 'Analysing…' : 'Upload your UI'}
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          {running
            ? 'Running accessibility checks. Results will appear in your dashboard.'
            : 'Drop a screenshot for an instant accessibility audit. Results go straight to your dashboard.'}
        </p>
      </motion.div>

      <div className="mt-10">
        <AnimatePresence mode="wait">
          {/* ── Upload state ── */}
          {!running && (
            <motion.div
              key="upload"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              {/* Drop zone */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Upload interface screenshot"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`relative flex min-h-56 cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed transition-all duration-200 ${
                  dragging
                    ? 'border-cyan-400 bg-cyan-400/8 scale-[1.01]'
                    : 'border-white/15 bg-white/3 hover:border-white/30 hover:bg-white/5'
                }`}
              >
                <motion.div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 ring-1 ring-white/10"
                  animate={dragging ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  {dragging ? (
                    <ImagePlus className="h-7 w-7 text-cyan-400" />
                  ) : (
                    <Upload className="h-7 w-7 text-violet-400" />
                  )}
                </motion.div>

                <div className="text-center">
                  <p className="text-base font-medium">
                    {dragging ? 'Drop to analyse' : 'Drop your screenshot here'}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    or{' '}
                    <span className="text-cyan-300 underline underline-offset-2">
                      click to browse
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]/60">PNG · JPG · WebP</p>
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleFile(file)
                  }}
                />
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                  role="alert"
                >
                  <X className="h-4 w-4 shrink-0" />
                  {error}
                </motion.p>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
                <div className="h-px flex-1 bg-white/8" />
                or try the built-in demo
                <div className="h-px flex-1 bg-white/8" />
              </div>

              {/* Demo button */}
              <button
                type="button"
                onClick={() => { setMode('demo'); setRunning(true) }}
                className="group flex w-full items-center gap-4 rounded-2xl border border-white/8 bg-white/4 px-5 py-4 text-left transition hover:border-violet-500/40 hover:bg-violet-500/5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Northwind Checkout Demo</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Pre-loaded UI with 6 known accessibility issues
                  </p>
                </div>
                <span className="ml-auto text-xs text-[var(--muted)] transition group-hover:text-violet-300">
                  Run →
                </span>
              </button>

              {/* Info note */}
              <p className="text-center text-xs text-[var(--muted)]/60">
                All analysis runs locally in your browser. Nothing is uploaded to a server.
              </p>
            </motion.div>
          )}

          {/* ── Analysis state ── */}
          {running && (
            <motion.div
              key="analysing"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <AnalysisProgress
                previewSrc={mode === 'upload' ? fileUrl : undefined}
                onComplete={() => void finish(mode, fileUrl)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
