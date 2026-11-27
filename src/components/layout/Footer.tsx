import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-lg font-semibold">AccessiUI</p>
          <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
            Build Better. Design Smarter. Make Every Interface Accessible. MCA capstone — a frontend
            accessibility testing and simulation platform.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Product</p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
            <li>
              <Link to="/dashboard">Dashboard</Link>
            </li>
            <li>
              <Link to="/simulator">Simulator</Link>
            </li>
            <li>
              <Link to="/history">History</Link>
            </li>
            <li>
              <Link to="/learning">Learning Hub</Link>
            </li>
            <li>
              <Link to="/settings">Settings</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Note</p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Screenshot analysis provides visual insights. Complete accessibility validation still
            needs DOM testing and assistive technologies.
          </p>
        </div>
      </div>
    </footer>
  )
}
