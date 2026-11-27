import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { downloadPdfReport } from '../utils/pdf'

export function GenerateReportPage() {
  const { id } = useParams()
  const { sessions } = useApp()
  const session = sessions.find((s) => s.id === id) ?? sessions[0]

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Nothing to generate</h1>
        <Link to="/test/new" className="mt-4 inline-block text-cyan-300">
          Start a test
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Generate Report</p>
      <h1 className="mt-2 text-4xl font-semibold">Share this pass</h1>
      <p className="mt-3 text-[var(--muted)]">
        Export a PDF built from the scores and issues stored in LocalStorage for {session.name}.
      </p>
      <div className="glass mt-8 rounded-3xl p-6">
        <p className="text-5xl font-semibold">{session.scores.overall}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">Overall accessibility score</p>
        <button
          type="button"
          className="mt-6 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-2 font-semibold text-slate-950"
          onClick={() => void downloadPdfReport(session)}
        >
          Download PDF
        </button>
      </div>
    </div>
  )
}
