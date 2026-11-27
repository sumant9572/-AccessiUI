import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from 'lucide-react'
import type { AccessibilityIssue } from '../../types'

const ICONS = {
  critical: OctagonAlert,
  warning: AlertTriangle,
  pass: CheckCircle2,
  info: Info,
}

export function IssueCard({ issue }: { issue: AccessibilityIssue }) {
  const Icon = ICONS[issue.severity]
  return (
    <article className="glass rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
            {issue.severity} · {issue.category}
            {issue.visualOnly ? ' · visual estimate' : ''}
          </p>
          <h3 className="mt-1 font-semibold">{issue.title}</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">{issue.description}</p>
          <p className="mt-3 text-sm">
            <span className="font-medium">Fix suggestion: </span>
            {issue.suggestion}
          </p>
          {issue.wcag && <p className="mt-2 font-mono text-xs text-cyan-300">{issue.wcag}</p>}
        </div>
      </div>
    </article>
  )
}
