import type { TestSession } from '../types'
import { sessionLabel } from './contrast'

export async function downloadPdfReport(session: TestSession): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 48
  let y = 64

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('AccessiUI Accessibility Report', margin, y)
  y += 28
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text(sessionLabel(session), margin, y)
  y += 18
  doc.text(`Generated ${new Date(session.updatedAt).toLocaleString()}`, margin, y)
  y += 18
  doc.text(`Source: ${session.source === 'demo' ? 'Interactive demo (DOM + visual)' : 'Screenshot (visual insights only)'}`, margin, y)
  y += 32

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text(`Overall score: ${session.scores.overall} / 100`, margin, y)
  y += 24
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  const cats = [
    ['Contrast', session.scores.contrast],
    ['Keyboard', session.scores.keyboard],
    ['Typography', session.scores.typography],
    ['Motion', session.scores.motion],
    ['Responsive', session.scores.responsive],
  ] as const
  cats.forEach(([label, value]) => {
    doc.text(`${label}: ${value}`, margin, y)
    y += 16
  })

  y += 12
  doc.setFont('helvetica', 'bold')
  doc.text('Issues', margin, y)
  y += 20
  doc.setFont('helvetica', 'normal')

  session.issues.forEach((issue, index) => {
    const block = `${index + 1}. [${issue.severity.toUpperCase()}] ${issue.title}\n${issue.description}\nFix: ${issue.suggestion}${issue.wcag ? `\nWCAG: ${issue.wcag}` : ''}`
    const lines = doc.splitTextToSize(block, 500)
    if (y + lines.length * 14 > 760) {
      doc.addPage()
      y = 64
    }
    doc.text(lines, margin, y)
    y += lines.length * 14 + 10
  })

  y += 8
  if (y > 720) {
    doc.addPage()
    y = 64
  }
  doc.setFontSize(9)
  doc.text(
    'Screenshot-based analysis provides visual accessibility insights. For complete validation, DOM testing and manual testing with assistive technologies are recommended.',
    margin,
    y,
    { maxWidth: 500 },
  )

  doc.save(`accessiui-report-${session.id.slice(0, 8)}.pdf`)
}
