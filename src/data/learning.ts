export interface Lesson {
  slug: string
  title: string
  summary: string
  level: 'Foundation' | 'Practical' | 'Advanced'
  minutes: number
  sections: { heading: string; body: string }[]
}

export const LESSONS: Lesson[] = [
  {
    slug: 'accessibility',
    title: 'Accessibility',
    summary: 'What accessibility means for interfaces, and why it is a product quality — not a compliance afterthought.',
    level: 'Foundation',
    minutes: 8,
    sections: [
      {
        heading: 'Who you are designing for',
        body: 'People using keyboards, screen readers, zoom, captions, switch devices, and color-vision differences. Temporary impairments (injury, bright sunlight, noisy rooms) expand that group further.',
      },
      {
        heading: 'Start with POUR',
        body: 'Perceivable, Operable, Understandable, Robust. If content fails one pillar, the experience is incomplete even if it looks polished.',
      },
    ],
  },
  {
    slug: 'wcag-basics',
    title: 'WCAG Basics',
    summary: 'A practical map of WCAG 2.2 A / AA / AAA and how AccessiUI maps tests to success criteria.',
    level: 'Foundation',
    minutes: 10,
    sections: [
      {
        heading: 'Aim for AA',
        body: 'Most public-sector and enterprise policies target WCAG 2.2 Level AA. AAA is excellent for specific content but rarely required everywhere.',
      },
      {
        heading: 'Criteria this product exercises',
        body: '1.4.3 Contrast, 1.4.4 Resize Text, 2.4.7 Focus Visible, 2.3.3 Animation, 2.5.8 Target Size, plus reminders that 4.1.2 Name, Role, Value needs DOM testing.',
      },
    ],
  },
  {
    slug: 'contrast',
    title: 'Contrast',
    summary: 'How relative luminance works and how to choose pairs that stay readable.',
    level: 'Practical',
    minutes: 7,
    sections: [
      {
        heading: 'The numbers that matter',
        body: 'Body text needs 4.5:1. Large text (18pt or 14pt bold) needs 3:1. UI components and graphical objects also need 3:1 against adjacent colors.',
      },
      {
        heading: 'Do not trust the mock',
        body: 'Overlays, images, and placeholders often fail even when the design system tokens pass. Check the rendered pixels.',
      },
    ],
  },
  {
    slug: 'keyboard',
    title: 'Keyboard Navigation',
    summary: 'Tab order, focus visibility, traps, and skip links.',
    level: 'Practical',
    minutes: 9,
    sections: [
      {
        heading: 'If you cannot Tab to it, it does not exist',
        body: 'Custom widgets need tabindex, keyboard operators, and a visible focus ring with sufficient contrast.',
      },
      {
        heading: 'Traps',
        body: 'Modals must cycle focus inside and restore it on close. Never remove focus outlines without a replacement.',
      },
    ],
  },
  {
    slug: 'screen-readers',
    title: 'Screen Readers',
    summary: 'Why screenshots cannot validate SR behavior, and what to test manually.',
    level: 'Advanced',
    minutes: 9,
    sections: [
      {
        heading: 'Names come from the accessibility tree',
        body: 'Visible text, labels, alt, and ARIA names are what NVDA, VoiceOver, and JAWS announce. Pixels are not enough.',
      },
      {
        heading: 'Use AccessiUI honestly',
        body: 'Treat screenshot scores as visual insight. Pair them with a live demo or real DOM pass.',
      },
    ],
  },
  {
    slug: 'typography',
    title: 'Typography',
    summary: 'Resize, reflow, line length, and reading comfort.',
    level: 'Practical',
    minutes: 6,
    sections: [
      {
        heading: '200% zoom should still work',
        body: 'Users enlarge text. Layouts that clip, overlap, or require two-axis scrolling fail 1.4.4 / 1.4.10.',
      },
    ],
  },
  {
    slug: 'aria',
    title: 'ARIA',
    summary: 'The first rule of ARIA and when roles actually help.',
    level: 'Advanced',
    minutes: 8,
    sections: [
      {
        heading: 'Prefer native HTML',
        body: 'A real button is better than a div with role=button. ARIA fills gaps; it does not replace semantics.',
      },
    ],
  },
  {
    slug: 'responsive-a11y',
    title: 'Responsive Accessibility',
    summary: 'Touch targets, overflow, and layout at every breakpoint.',
    level: 'Practical',
    minutes: 6,
    sections: [
      {
        heading: 'Targets and overflow',
        body: '24×24 CSS pixels is the WCAG minimum; 44×44 remains a better touch heuristic. Horizontal scroll is usually a bug.',
      },
    ],
  },
  {
    slug: 'reduced-motion',
    title: 'Reduced Motion',
    summary: 'Vestibular safety and how to design motion that can sit still.',
    level: 'Practical',
    minutes: 5,
    sections: [
      {
        heading: 'Honor the preference',
        body: 'prefers-reduced-motion should disable parallax, auto-playing loops, and large transitions. Keep opacity/color changes if they communicate state.',
      },
    ],
  },
  {
    slug: 'accessible-forms',
    title: 'Accessible Forms',
    summary: 'Labels, errors, and instructions that work with assistive tech.',
    level: 'Practical',
    minutes: 8,
    sections: [
      {
        heading: 'Every input needs a name',
        body: 'Visible labels, describedby errors, and autocomplete attributes make forms faster and safer.',
      },
    ],
  },
]
