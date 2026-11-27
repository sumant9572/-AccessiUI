export const FEATURES = [
  {
    id: 'vision',
    title: 'Color Vision Simulation',
    description: 'Preview interfaces through protanopia, deuteranopia, tritanopia, grayscale, and low-vision lenses.',
    detail: 'Canvas filters plus pixel matrices so you see what actually changes — not a decorative overlay.',
  },
  {
    id: 'contrast',
    title: 'Contrast Checker',
    description: 'WCAG 2.2 contrast ratios with AA/AAA status, live previews, and copyable CSS.',
    detail: 'Ratios update as you type. Suggested pairs keep body text above 4.5:1.',
  },
  {
    id: 'keyboard',
    title: 'Keyboard Navigation',
    description: 'Tab, Shift+Tab, arrows, Enter, Space, and Escape with a visible focus order map.',
    detail: 'Catches missing rings, traps, and skip-link gaps that screenshots cannot see.',
  },
  {
    id: 'motion',
    title: 'Motion Testing',
    description: 'Dial speed, disable animation, and honor prefers-reduced-motion in a lab environment.',
    detail: 'Risk levels stay honest: decorative motion is fine, vestibular triggers are not.',
  },
  {
    id: 'type',
    title: 'Typography Testing',
    description: 'Scale type to 200%, adjust line-height and letter-spacing, and watch clipping appear.',
    detail: 'Readability scoring uses size, contrast, and measure together.',
  },
  {
    id: 'responsive',
    title: 'Responsive Preview',
    description: 'Desktop through small mobile with animated frame resizing and overflow flags.',
    detail: 'Touch-target and clipping warnings update as the frame morphs.',
  },
  {
    id: 'score',
    title: 'Accessibility Score',
    description: 'Weighted scoring across contrast, keyboard, type, motion, and layout.',
    detail: 'Numbers are derived from tests you actually ran — not a random 87.',
  },
  {
    id: 'fixes',
    title: 'Smart Fix Suggestions',
    description: 'Each issue ships with a concrete remediation and WCAG mapping.',
    detail: 'Critical, warning, and pass states are never color-only.',
  },
] as const

export const HOW_IT_WORKS = [
  { step: '01', title: 'Upload', copy: 'Drop a screenshot or launch the interactive demo UI.' },
  { step: '02', title: 'Test', copy: 'Run vision, contrast, keyboard, type, motion, and viewport checks.' },
  { step: '03', title: 'Analyze', copy: 'AccessiUI scores each category and lists evidence-backed issues.' },
  { step: '04', title: 'Fix', copy: 'Apply suggested color, focus, type, and motion remediations.' },
  { step: '05', title: 'Re-test', copy: 'Re-run the same suite and compare before / after scores.' },
  { step: '06', title: 'Report', copy: 'Export a shareable report for your team or dissertation appendix.' },
] as const

export const STORY_STEPS = [
  { id: 'upload', label: 'Upload', title: 'Bring an interface in', copy: 'Screenshots give visual insight. The live demo unlocks keyboard and DOM checks.' },
  { id: 'analyze', label: 'Analyze', title: 'Scan what pixels can tell you', copy: 'Contrast edges, palette dominance, and density are measured on-device.' },
  { id: 'discover', label: 'Discover Issues', title: 'See the gaps clearly', copy: 'Critical, warning, and pass states are labelled in text — not color alone.' },
  { id: 'fix', label: 'Fix', title: 'Ship concrete remediations', copy: 'Copy CSS, enlarge targets, restore focus, and quiet motion.' },
  { id: 'retest', label: 'Re-test', title: 'Prove the improvement', copy: 'History stores every run in LocalStorage so deltas stay honest.' },
  { id: 'improve', label: 'Improve', title: 'Keep raising the floor', copy: 'Achievements and the learning hub turn testing into a practice, not a one-off.' },
] as const
