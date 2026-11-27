import type { CategoryScores } from '../../types'
import { AnimatedCounter } from '../animations/AnimatedCounter'

const LABELS: { key: keyof CategoryScores; label: string }[] = [
  { key: 'contrast', label: 'Contrast' },
  { key: 'keyboard', label: 'Keyboard' },
  { key: 'typography', label: 'Typography' },
  { key: 'motion', label: 'Motion' },
  { key: 'responsive', label: 'Responsive' },
]

export function CategoryBars({ scores }: { scores: CategoryScores }) {
  return (
    <ul className="space-y-3">
      {LABELS.map(({ key, label }) => (
        <li key={key}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{label}</span>
            <span>
              <AnimatedCounter value={scores[key]} />%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700"
              style={{ width: `${scores[key]}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
