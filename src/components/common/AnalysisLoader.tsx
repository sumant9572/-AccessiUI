import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DemoInterface } from '../simulator/DemoInterface'

const STAGES = [
  'Uploading...',
  'Analyzing colors...',
  'Checking contrast...',
  'Testing typography...',
  'Checking responsive layout...',
  'Generating accessibility score...',
]

export function AnalysisLoader({
  onComplete,
  previewSrc,
}: {
  onComplete: () => void
  previewSrc?: string
}) {
  const [index, setIndex] = useState(0)
  const done = index >= STAGES.length

  useEffect(() => {
    if (done) {
      const t = window.setTimeout(onComplete, 700)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setIndex((i) => i + 1), 700)
    return () => window.clearTimeout(t)
  }, [index, done, onComplete])

  return (
    <div className="glass mx-auto max-w-3xl rounded-3xl p-6" role="status" aria-live="polite">
      <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Start Accessibility Test</p>
      <h2 className="mt-2 text-2xl font-semibold">{done ? 'Analysis Complete' : 'Analyzing Interface...'}</h2>
      <div className="relative mt-6 overflow-hidden rounded-2xl border border-white/10">
        {previewSrc ? (
          <img src={previewSrc} alt="Interface being analyzed" className="max-h-72 w-full object-cover" />
        ) : (
          <DemoInterface reducedMotion />
        )}
        {!done && <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-cyan-300/0 via-cyan-300/50 to-cyan-300/0" style={{ animation: 'scan 1.4s linear infinite' }} />}
      </div>
      <ol className="mt-6 space-y-2">
        {STAGES.map((stage, i) => (
          <li key={stage} className={`flex items-center gap-2 text-sm ${i < index ? 'text-cyan-300' : i === index ? 'text-[var(--text)]' : 'text-[var(--muted)]'}`}>
            {i < index ? <Check className="h-4 w-4" /> : <span className="h-4 w-4 rounded-full border border-current" />}
            {stage}
          </li>
        ))}
      </ol>
      {done && (
        <p className="mt-4 font-medium text-cyan-300">
          Analysis Complete <span aria-hidden="true">✓</span>
        </p>
      )}
    </div>
  )
}
