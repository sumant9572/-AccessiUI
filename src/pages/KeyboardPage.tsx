import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { overallScore } from '../utils/contrast'

const ITEMS = [
  { id: 'skip', label: 'Skip to form' },
  { id: 'upload', label: 'Upload UI Button' },
  { id: 'demo', label: 'Try Interactive Demo' },
  { id: 'email', label: 'Email field' },
  { id: 'trap', label: 'Broken modal action' },
  { id: 'pay', label: 'Pay now' },
]

export function KeyboardPage() {
  const { activeSession, upsertSession } = useApp()
  const [index, setIndex] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [trap, setTrap] = useState(false)
  const live = useRef<HTMLDivElement>(null)
  const current = ITEMS[index]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['Tab', 'Escape', 'Enter', ' ', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        setLog((l) => [`${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`, ...l].slice(0, 8))
      }
      if (e.key === 'Escape') {
        setTrap(false)
        return
      }
      if (trap && e.key === 'Tab') {
        e.preventDefault()
        return
      }
      if (e.key === 'Tab') {
        e.preventDefault()
        setIndex((i) => {
          const next = e.shiftKey ? (i - 1 + ITEMS.length) % ITEMS.length : (i + 1) % ITEMS.length
          return next
        })
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIndex((i) => (i + 1) % ITEMS.length)
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setIndex((i) => (i - 1 + ITEMS.length) % ITEMS.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [trap])

  const complete = () => {
    if (!activeSession) return
    const scores = { ...activeSession.scores, keyboard: 86 }
    upsertSession({
      ...activeSession,
      keyboardCompleted: true,
      scores: { ...scores, overall: overallScore(scores) },
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Keyboard Tester</p>
      <h1 className="mt-2 text-4xl font-semibold">Walk the focus order</h1>
      <p className="mt-3 text-[var(--muted)]">
        Use Tab, Shift+Tab, arrows, Enter, Space, and Escape. The glowing ring is the simulated focus
        indicator.
      </p>

      <div className="mt-6 flex flex-wrap gap-2 text-xs">
        {['TAB', 'SHIFT + TAB', 'ENTER', 'SPACE', 'ESC', 'ARROW KEYS'].map((k) => (
          <span key={k} className="rounded-full border border-[var(--line)] px-3 py-1 font-mono">
            {k}
          </span>
        ))}
      </div>

      <p className="mt-6">
        Current Focus: <strong>{current.label}</strong>
      </p>
      <div ref={live} className="sr-only" aria-live="polite">
        Current focus {current.label}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {ITEMS.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={`rounded-2xl border px-4 py-6 text-left ${
              i === index ? 'border-cyan-300 ring-4 ring-cyan-300/40' : 'border-[var(--line)]'
            } ${item.id === 'trap' ? 'outline-none' : ''}`}
            onClick={() => {
              setIndex(i)
              if (item.id === 'trap') setTrap(true)
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        <li className="glass rounded-2xl p-4">Missing focus indicator — simulated on the trap control until you open it.</li>
        <li className="glass rounded-2xl p-4">Poor focus visibility — 1px rings fail on the demo CTA.</li>
        <li className="glass rounded-2xl p-4">Incorrect focus order — skip link should lead the sequence.</li>
        <li className="glass rounded-2xl p-4">
          Keyboard trap — {trap ? 'active (press Escape)' : 'click Broken modal action to simulate'}
        </li>
      </ul>

      <div className="mt-6 flex gap-3">
        <button type="button" className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white" onClick={complete}>
          Mark keyboard pass complete
        </button>
        <p className="text-sm text-[var(--muted)]">Recent keys: {log.join(' · ') || '—'}</p>
      </div>
    </div>
  )
}
