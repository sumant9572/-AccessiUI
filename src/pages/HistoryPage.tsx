import { Link } from 'react-router-dom'
import { GlowCard } from '../components/animations/GlowCard'
import { useApp } from '../context/AppContext'

export function HistoryPage() {
  const { sessions, deleteSession } = useApp()

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">History</p>
      <h1 className="mt-2 text-4xl font-semibold">Test history</h1>
      {sessions.length === 0 ? (
        <p className="mt-6 text-[var(--muted)]">
          No runs stored yet.{' '}
          <Link className="text-cyan-300" to="/test/new">
            Start Testing
          </Link>
        </p>
      ) : (
        <div className="mt-8 grid gap-4">
          {sessions.map((session) => (
            <GlowCard key={session.id}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{session.name}</p>
                  <p className="text-sm text-[var(--muted)]">{new Date(session.createdAt).toLocaleString()}</p>
                </div>
                <p className="text-3xl font-semibold">{session.scores.overall}</p>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">
                {session.issues.length} issues · {session.status} · {session.source}
              </p>
              <div className="mt-4 flex gap-3">
                <Link to={`/report/${session.id}`} className="text-sm text-cyan-300">
                  Open report
                </Link>
                <button type="button" className="text-sm text-rose-300" onClick={() => deleteSession(session.id)}>
                  Delete
                </button>
              </div>
            </GlowCard>
          ))}
        </div>
      )}
    </div>
  )
}
