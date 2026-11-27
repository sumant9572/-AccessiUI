import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CategoryScores } from '../../types'

export function ScoreChart({ scores }: { scores: CategoryScores }) {
  const data = [
    { name: 'Contrast', value: scores.contrast },
    { name: 'Keyboard', value: scores.keyboard },
    { name: 'Type', value: scores.typography },
    { name: 'Motion', value: scores.motion },
    { name: 'Layout', value: scores.responsive },
  ]

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="name" stroke="#9aa6b8" fontSize={12} />
          <YAxis stroke="#9aa6b8" fontSize={12} domain={[0, 100]} />
          <Tooltip
            contentStyle={{ background: '#101626', border: '1px solid rgba(255,255,255,0.1)' }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.value >= 80 ? '#22d3ee' : entry.value >= 60 ? '#7c5cff' : '#f43f5e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
