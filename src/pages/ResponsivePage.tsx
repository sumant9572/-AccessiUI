import { useMemo, useState } from 'react'
import { DemoInterface } from '../components/simulator/DemoInterface'
import { useApp } from '../context/AppContext'
import { overallScore } from '../utils/contrast'

const DEVICES = [
  { id: 'desktop', label: 'Desktop', width: 1100 },
  { id: 'laptop', label: 'Laptop', width: 960 },
  { id: 'tablet', label: 'Tablet', width: 768 },
  { id: 'mobile', label: 'Mobile', width: 390 },
  { id: 'small', label: 'Small Mobile', width: 320 },
] as const

export function ResponsivePage() {
  const { activeSession, upsertSession } = useApp()
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('desktop')
  const current = DEVICES.find((d) => d.id === device)!

  const warnings = useMemo(() => {
    const list: string[] = []
    if (current.width <= 390) {
      list.push('Small touch target on the overflow control')
      list.push('Button overflow risk on Pay now at large type')
    }
    if (current.width <= 320) {
      list.push('Horizontal overflow on the summary aside')
      list.push('Text clipping in the 12px helper copy')
      list.push('Poor spacing between quantity steppers')
    }
    return list
  }, [current.width])

  const save = () => {
    if (!activeSession) return
    const responsive = current.width <= 320 ? 58 : current.width <= 390 ? 70 : 88
    const scores = { ...activeSession.scores, responsive }
    upsertSession({
      ...activeSession,
      scores: { ...scores, overall: overallScore(scores) },
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Responsive Preview</p>
      <h1 className="mt-2 text-4xl font-semibold">Device lab</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {DEVICES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rounded-full px-3 py-1.5 text-sm ${device === item.id ? 'bg-violet-500 text-white' : 'border border-[var(--line)]'}`}
            onClick={() => setDevice(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto pb-4">
        <div
          className="mx-auto overflow-hidden rounded-[1.8rem] border border-white/15 bg-slate-950 shadow-2xl transition-all duration-500"
          style={{ width: Math.min(current.width, 1100) }}
        >
          <DemoInterface />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {warnings.length === 0 ? (
          <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-sm text-cyan-200">No viewport warnings at this width</span>
        ) : (
          warnings.map((w) => (
            <span key={w} className="rounded-full bg-rose-400/15 px-3 py-1 text-sm text-rose-200">
              {w}
            </span>
          ))
        )}
      </div>
      <button type="button" className="mt-6 rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white" onClick={save}>
        Save responsive result
      </button>
    </div>
  )
}
