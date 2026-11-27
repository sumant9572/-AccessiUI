import { Link, useParams } from 'react-router-dom'
import { CategoryBars } from '../components/charts/CategoryBars'
import { ScoreChart } from '../components/charts/ScoreChart'
import { ScoreRing } from '../components/charts/ScoreRing'
import { IssueCard } from '../components/accessibility/IssueCard'
import { useApp } from '../context/AppContext'
import { downloadPdfReport } from '../utils/pdf'

export function ReportPage() {
  const { id } = useParams()
  const { sessions } = useApp()
  const session = sessions.find((s) => s.id === id) ?? sessions[0]

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">No report available</h1>
        <Link className="mt-4 inline-block text-cyan-300" to="/test/new">
          Run a test first
        </Link>
      </div>
    )
  }

  const critical = session.issues.filter((i) => i.severity === 'critical')
  const warnings = session.issues.filter((i) => i.severity === 'warning')
  const passed = session.issues.filter((i) => i.severity === 'pass')

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Accessibility Report</p>
      <h1 className="mt-2 text-4xl font-semibold">{session.name}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {session.source === 'upload'
          ? 'Visual insights from a screenshot. Keyboard, ARIA, and screen reader checks still require a live DOM.'
          : 'Interactive demo with visual and keyboard findings.'}
      </p>

      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <ScoreRing value={session.scores.overall} />
        <CategoryBars scores={session.scores} />
      </div>

      <div className="glass mt-8 rounded-3xl p-6">
        <h2 className="text-xl font-semibold">Category chart</h2>
        <ScoreChart scores={session.scores} />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-[var(--muted)]">Critical Issues</p>
          <p className="text-3xl font-semibold">{critical.length}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-[var(--muted)]">Warnings</p>
          <p className="text-3xl font-semibold">{warnings.length}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-[var(--muted)]">Passed Tests</p>
          <p className="text-3xl font-semibold">{passed.length}</p>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-semibold">Findings</h2>
      <div className="mt-4 grid gap-4">
        {session.issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white"
          onClick={() => window.print()}
        >
          Print Report
        </button>
        <button
          type="button"
          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
          onClick={() => void downloadPdfReport(session)}
        >
          Download PDF
        </button>
        <Link to={`/report/${session.id}/generate`} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">
          Generate package
        </Link>
      </div>
    </div>
  )
}
