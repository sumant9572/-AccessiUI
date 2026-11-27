# AccessiUI

**Build Better. Design Smarter. Make Every Interface Accessible.**

A frontend accessibility and UX testing & simulation platform. Visual analysis, WCAG contrast math, color-vision simulation, keyboard focus lab, motion/type/viewport testers, scored reports, and LocalStorage history — no backend required.

🔗 **Live Demo:** [https://sumant9572.github.io/-AccessiUI/](https://sumant9572.github.io/-AccessiUI/)

## Features

- 🎨 **Color Vision Simulator** — Preview UI through 8 types of color blindness
- ♿ **WCAG Contrast Checker** — Real-time contrast ratio analysis (AA/AAA)
- ⌨️ **Keyboard Focus Lab** — Test keyboard navigation and focus order
- 🖼️ **Screenshot Analyzer** — Upload screenshots for visual accessibility insights
- 📊 **Scored Reports** — Exportable PDF accessibility audit reports
- 🌀 **Motion Sensitivity Tester** — Simulate reduced-motion preferences
- 📱 **Responsive Viewport Tester** — Check layouts across breakpoints
- 🔤 **Typography Tester** — Validate font size, line height, and readability
- 🏆 **Achievements** — Gamified learning milestones
- 📚 **Learning Hub** — Accessibility guidelines and resources
- 💾 **Local History** — All past tests stored in LocalStorage, no backend needed

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Open the printed local URL (typically `http://localhost:5173`).

## Deploy to GitHub Pages

```bash
npm run build
# Then push the dist/ folder or use GitHub Actions
```

The site is deployed at: [https://sumant9572.github.io/-AccessiUI/](https://sumant9572.github.io/-AccessiUI/)

## Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool |
| Tailwind CSS v4 | Styling |
| Framer Motion | Animations |
| React Router v7 | Client-side routing |
| Lucide React | Icons |
| Recharts | Data visualization |
| Canvas API | Screenshot analysis |
| jsPDF + html2canvas | PDF report export |

## Notes

Screenshot analysis provides **visual insights only**. Keyboard, ARIA, semantics, and screen readers still need a live DOM and assistive-technology testing.

## License

MIT
