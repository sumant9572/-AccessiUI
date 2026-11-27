import type { Achievement } from '../types'

export const ACHIEVEMENT_CATALOG: Achievement[] = [
  {
    id: 'first-test',
    title: 'First Test',
    description: 'Run your first AccessiUI analysis.',
  },
  {
    id: 'contrast-explorer',
    title: 'Contrast Explorer',
    description: 'Inspect contrast on a live interface or screenshot.',
  },
  {
    id: 'keyboard-tester',
    title: 'Keyboard Tester',
    description: 'Complete a keyboard navigation pass.',
  },
  {
    id: 'motion-detective',
    title: 'Motion Detective',
    description: 'Evaluate a reduced-motion experience.',
  },
  {
    id: 'accessibility-pro',
    title: 'Accessibility Pro',
    description: 'Reach an overall score of 85 or higher.',
  },
  {
    id: 'repeat-tester',
    title: 'Steady Improver',
    description: 'Keep three or more tests in history.',
  },
]
