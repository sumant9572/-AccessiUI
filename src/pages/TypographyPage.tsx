import { useMemo, useState } from 'react'
import { contrastRatio, overallScore } from '../utils/contrast'
import { useApp } from '../context/AppContext'

export function TypographyPage() {
  const { activeSession, upsertSession } = useApp()
  const [size, setSize] = useState(100)
  const [line, setLine] = useState(1.4)
  const [spacing, setSpacing] = useState(0)
  const [fg, setFg] = useState('#9ca3af')
  const [bg, setBg] = useState('#111827')

  const ratio = contrastRatio(fg, bg)
  const readability = useMemo(() => {
    const sizeScore = Math.min(100, size)
    const lineScore = Math.min(100, (line / 1.5) * 100)
    const contrastScore = Math.min(100, (ratio / 4.5) * 100)
    return Math.round(sizeScore * 0.35 + lineScore * 0.25 + contrastScore * 0.4)
  }, [size, line, ratio])

  const save = () => {
    if (!activeSession) return
    const scores = { ...activeSession.scores, typography: readability }
    upsertSession({
      ...activeSession,
      typographyScale: size,
      scores: { ...scores, overall: overallScore(scores) },
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Typography Tester</p>
      <h1 className="mt-2 text-4xl font-semibold">Readability lab</h1>
      <p className="mt-3 text-[var(--muted)]">Scale type, open the leading, and watch contrast interact with measure.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {[100, 125, 150, 175, 200].map((v) => (
          <button
            key={v}
            type="button"
            className={`rounded-full px-3 py-1.5 text-sm ${size === v ? 'bg-violet-500 text-white' : 'border border-[var(--line)]'}`}
            onClick={() => setSize(v)}
          >
            {v}%
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="glass rounded-2xl p-4 text-sm">
          Font Size ({size}%)
          <input className="mt-2 w-full" type="range" min={100} max={200} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </label>
        <label className="glass rounded-2xl p-4 text-sm">
          Line Height ({line.toFixed(2)})
          <input className="mt-2 w-full" type="range" min={1} max={2} step={0.05} value={line} onChange={(e) => setLine(Number(e.target.value))} />
        </label>
        <label className="glass rounded-2xl p-4 text-sm">
          Letter Spacing ({spacing}px)
          <input className="mt-2 w-full" type="range" min={-1} max={4} step={0.1} value={spacing} onChange={(e) => setSpacing(Number(e.target.value))} />
        </label>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="glass rounded-2xl p-4 text-sm">
          Text color
          <input type="color" className="mt-2 h-10 w-full" value={fg} onChange={(e) => setFg(e.target.value)} />
        </label>
        <label className="glass rounded-2xl p-4 text-sm">
          Surface
          <input type="color" className="mt-2 h-10 w-full" value={bg} onChange={(e) => setBg(e.target.value)} />
        </label>
      </div>

      <div className="glass mt-6 rounded-3xl p-6 transition-all" style={{ color: fg, background: bg }}>
        <p style={{ fontSize: `${(16 * size) / 100}px`, lineHeight: line, letterSpacing: `${spacing}px` }}>
          Accessible typography keeps sentences open enough to scan, contrast high enough to parse, and
          size generous enough that 200% zoom does not clip the call to action.
        </p>
      </div>

      <div className="mt-6 glass rounded-3xl p-6">
        <p className="text-sm text-[var(--muted)]">Readability Score</p>
        <p className="text-4xl font-semibold">{readability}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500" style={{ width: `${readability}%` }} />
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">Contrast {ratio.toFixed(2)}:1 · {ratio >= 4.5 ? 'AA body text' : 'below AA body text'}</p>
        <button type="button" className="mt-4 rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white" onClick={save}>
          Save typography result
        </button>
      </div>
    </div>
  )
}
