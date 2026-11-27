import { useMemo, useState } from 'react'
import { contrastStatus, evaluateContrast, suggestForeground } from '../utils/contrast'
import { useApp } from '../context/AppContext'

export function ContrastPage() {
  const { activeSession, upsertSession } = useApp()
  const [fg, setFg] = useState('#6b7280')
  const [bg, setBg] = useState('#f3f4f6')
  const [copied, setCopied] = useState(false)

  const result = useMemo(() => evaluateContrast(fg, bg), [fg, bg])
  const status = contrastStatus(result.ratio)
  const suggested = suggestForeground(bg)

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Contrast Checker</p>
      <h1 className="mt-2 text-4xl font-semibold">Measure real WCAG contrast</h1>
      <p className="mt-3 text-[var(--muted)]">
        Ratios use relative luminance (WCAG 2). Status is also announced as Pass, Warning, or Fail —
        never color alone.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <label className="glass rounded-3xl p-5">
          Foreground
          <input className="mt-2 h-12 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" value={fg} onChange={(e) => setFg(e.target.value)} />
          <input type="color" className="mt-2 h-10 w-full" value={fg} onChange={(e) => setFg(e.target.value)} aria-label="Foreground color picker" />
        </label>
        <label className="glass rounded-3xl p-5">
          Background
          <input className="mt-2 h-12 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" value={bg} onChange={(e) => setBg(e.target.value)} />
          <input type="color" className="mt-2 h-10 w-full" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Background color picker" />
        </label>
      </div>

      <div className="glass mt-6 rounded-3xl p-6">
        <p className="text-sm text-[var(--muted)]">Contrast Ratio</p>
        <p className="text-5xl font-semibold">{result.ratio.toFixed(2)} : 1</p>
        <p
          className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
            status === 'pass' ? 'bg-cyan-400/20 text-cyan-200' : status === 'warning' ? 'bg-amber-400/20 text-amber-200' : 'bg-rose-400/20 text-rose-200'
          }`}
        >
          {status === 'pass' ? 'PASS' : status === 'warning' ? 'WARNING' : 'FAIL'}
        </p>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <li>AA normal text: {result.aaNormal ? 'Yes' : 'No'}</li>
          <li>AAA normal text: {result.aaaNormal ? 'Yes' : 'No'}</li>
          <li>AA large text: {result.aaLarge ? 'Yes' : 'No'}</li>
          <li>AAA large text: {result.aaaLarge ? 'Yes' : 'No'}</li>
        </ul>
        <div className="mt-6 rounded-2xl p-6 text-lg" style={{ color: fg, background: bg }}>
          The quick accessible fox keeps this sentence readable.
        </div>
        <p className="mt-4 text-sm">
          Suggested foreground for this background: <code>{suggested}</code>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white"
            onClick={async () => {
              await navigator.clipboard.writeText(`color: ${fg};\nbackground: ${bg};`)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1600)
            }}
          >
            {copied ? 'Copied ✓' : 'Copy CSS'}
          </button>
          {activeSession && (
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
              onClick={() => {
                const next = {
                  ...activeSession,
                  contrastChecks: [result, ...activeSession.contrastChecks],
                  scores: {
                    ...activeSession.scores,
                    contrast: Math.round((activeSession.scores.contrast + Math.min(100, result.ratio * 12)) / 2),
                  },
                  updatedAt: new Date().toISOString(),
                }
                next.scores.overall = Math.round(
                  next.scores.contrast * 0.25 +
                    next.scores.keyboard * 0.2 +
                    next.scores.typography * 0.2 +
                    next.scores.motion * 0.15 +
                    next.scores.responsive * 0.2,
                )
                upsertSession(next)
              }}
            >
              Save to current test
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
