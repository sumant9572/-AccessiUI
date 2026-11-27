import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { IssueCard } from '../components/accessibility/IssueCard'
import { ScoreRing } from '../components/charts/ScoreRing'
import { useApp } from '../context/AppContext'

export function IssuesPage() {
  const { id } = useParams()
  const { sessions, setActiveSessionId } = useApp()
  const session = sessions.find((s) => s.id === id) ?? sessions[0]

  useEffect(() => {
    if (session && id) setActiveSessionId(session.id)
  }, [session, id, setActiveSessionId])

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">No test yet</h1>
        <Link to="/test/new" className="mt-4 inline-block text-cyan-300">
          Start testing →
        </Link>
      </div>
    )
  }

  const critical = session.issues.filter((i) => i.severity === 'critical').length
  const warnings = session.issues.filter((i) => i.severity === 'warning').length

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Issues & Fixes</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-semibold">{session.name}</h1>
          <p className="mt-2 text-[var(--muted)]">
            {critical} critical · {warnings} warnings · {session.issues.length} findings
          </p>
        </div>
        <ScoreRing value={session.scores.overall} size={140} />
      </div>
      <div className="mt-8 grid gap-4">
        {session.issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={`/report/${session.id}`} className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white">
          Open report
        </Link>
        <Link to="/simulator" className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">
          Simulator
        </Link>
        <Link to="/contrast" className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">
          Contrast
        </Link>
        <Link to="/keyboard" className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">
          Keyboard
        </Link>
      </div>
    </div>
  )
}
