import { useEffect, useRef, useState } from 'react'
import { VISION_LABELS, cssFilterForMode, simulateCanvas } from '../utils/colorVision'
import { loadImage } from '../utils/analysis'
import type { VisionMode } from '../types'
import { DemoInterface } from '../components/simulator/DemoInterface'
import { useApp } from '../context/AppContext'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MODES = Object.keys(VISION_LABELS) as VisionMode[]

export function SimulatorPage() {
  const { activeSession } = useApp()
  const reduce = useReducedMotion()
  const [mode, setMode] = useState<VisionMode>('normal')
  const [view, setView] = useState<'original' | 'simulation' | 'split'>('split')
  const [split, setSplit] = useState(50)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const src = activeSession?.imageDataUrl

  const filter = cssFilterForMode(mode)

  const applyCanvas = async (dataUrl: string, next: VisionMode) => {
    const img = await loadImage(dataUrl)
    const source = document.createElement('canvas')
    source.width = img.width
    source.height = img.height
    source.getContext('2d')?.drawImage(img, 0, 0)
    const simulated = simulateCanvas(source, next)
    const target = canvasRef.current
    if (!target) return
    target.width = simulated.width
    target.height = simulated.height
    target.getContext('2d')?.drawImage(simulated, 0, 0)
  }

  useEffect(() => {
    if (src) void applyCanvas(src, mode)
  }, [src, mode])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Accessibility Simulator</p>
      <h1 className="mt-2 text-4xl font-semibold">Color vision and perception lab</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">
        Pixel matrices and CSS filters simulate common vision conditions. This is a visual aid, not a
        clinical assessment, and it cannot test semantics.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {MODES.map((item) => (
          <button
            key={item}
            type="button"
            className={`rounded-full px-3 py-1.5 text-sm ${mode === item ? 'bg-violet-500 text-white' : 'border border-[var(--line)]'}`}
            onClick={() => setMode(item)}
            aria-pressed={mode === item}
          >
            {VISION_LABELS[item]}
          </button>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        {(['original', 'simulation', 'split'] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`rounded-full px-3 py-1.5 text-sm capitalize ${view === item ? 'bg-cyan-400 text-slate-950' : 'border border-[var(--line)]'}`}
            onClick={() => setView(item)}
          >
            {item === 'split' ? 'Side-by-Side' : item}
          </button>
        ))}
      </div>

      <div className="glass relative mt-8 overflow-hidden rounded-3xl p-4">
        {src ? (
          <div className="relative overflow-hidden rounded-2xl">
            <img src={src} alt="Original uploaded interface" className="w-full" />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                width: view === 'original' ? '0%' : view === 'simulation' ? '100%' : `${split}%`,
              }}
            >
              <canvas ref={canvasRef} className="h-full w-full max-w-none" />
            </div>
            {view === 'split' && (
              <input
                type="range"
                min={0}
                max={100}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="absolute bottom-4 left-1/2 w-2/3 -translate-x-1/2"
                aria-label="Original versus simulated comparison"
              />
            )}
          </div>
        ) : (
          <div
            className="transition"
            style={{
              filter,
              transform: mode === 'largeText' ? 'scale(1.12)' : undefined,
              transformOrigin: 'top left',
            }}
          >
            <DemoInterface
              highContrast={mode === 'highContrast'}
              largeText={mode === 'largeText'}
              reducedMotion={mode === 'reducedMotion' || reduce}
            />
          </div>
        )}
      </div>
    </div>
  )
}
