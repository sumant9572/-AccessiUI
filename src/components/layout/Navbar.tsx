import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Sparkles, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { MagneticButton } from '../animations/MagneticButton'

const NAV_LINKS = [
  { label: 'Home',         to: '/'                          },
  { label: 'Features',     to: '/',  hash: 'features'       },
  { label: 'How it Works', to: '/',  hash: 'how-it-works'   },
  { label: 'Learning',     to: '/',  hash: 'learning'       },
] as const

export function Navbar() {
  const { settings } = useApp()
  const [open, setOpen]               = useState(false)
  const [scrolled, setScrolled]       = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const reduce       = useReducedMotion()
  const location     = useLocation()
  const navigate     = useNavigate()
  const observerRef  = useRef<IntersectionObserver | null>(null)

  /* ── scroll-based blur ──────────────────────────────────────────────────── */
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', handler, { passive: true })
    handler()
    return () => window.removeEventListener('scroll', handler)
  }, [])

  /* ── section highlight via IntersectionObserver ─────────────────────────── */
  useEffect(() => {
    if (location.pathname !== '/') { setActiveSection(null); return }
    observerRef.current?.disconnect()

    const ids     = NAV_LINKS.filter((l) => 'hash' in l).map((l) => (l as { hash: string }).hash)
    const ratios  = new Map<string, number>()

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target.id, e.intersectionRatio)
        let best: string | null = null
        let top = 0
        for (const [id, r] of ratios) { if (r > top) { top = r; best = id } }
        setActiveSection(top > 0 ? best : null)
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observerRef.current.observe(el)
    }
    return () => observerRef.current?.disconnect()
  }, [location.pathname])

  /* ── smooth-scroll (cross-route aware) ──────────────────────────────────── */
  function scrollTo(id: string, closeMenu = false) {
    if (closeMenu) setOpen(false)
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    } else {
      sessionStorage.setItem('scrollTo', id)
      navigate('/')
    }
  }

  const activeCls  = 'text-[var(--text)] font-medium'
  const defaultCls = 'text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || open
          ? 'border-b border-white/10 bg-[var(--bg-elevated)] shadow-lg backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-lg shadow-violet-500/30">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">AccessiUI</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const hash = 'hash' in link ? link.hash : undefined

            if (hash) {
              const isActive = activeSection === hash
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => scrollTo(hash)}
                  className={`relative rounded-md px-3 py-1.5 text-sm ${isActive ? activeCls : defaultCls}`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-md bg-white/8 ring-1 ring-white/10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              )
            }

            return (
              <NavLink
                key={link.label}
                to={link.to}
                end
                className={({ isActive }) =>
                  `relative rounded-md px-3 py-1.5 text-sm ${isActive && !activeSection ? activeCls : defaultCls}`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && !activeSection && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-md bg-white/8 ring-1 ring-white/10"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Right side: Start Testing + Login + Sign Up + hamburger */}
        <div className="flex items-center gap-2">

          {/* Start Testing — primary CTA, always visible on md+ */}
          <Link to="/test/new" className="hidden md:block">
            <MagneticButton className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-violet-500/25 transition hover:brightness-110 active:scale-95">
              <Zap className="h-3.5 w-3.5 transition group-hover:rotate-12" aria-hidden="true" />
              Start Testing
            </MagneticButton>
          </Link>

          {/* Login */}
          <Link
            to="/login"
            className="hidden rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:border-white/30 hover:text-[var(--text)] md:inline-flex"
          >
            Login
          </Link>

          {/* Sign Up */}
          <Link
            to="/signup"
            className="hidden rounded-full bg-white/8 px-4 py-2 text-sm font-medium text-[var(--text)] ring-1 ring-white/10 transition hover:bg-white/12 md:inline-flex"
          >
            Sign Up
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            className="border-t border-[var(--line)] px-4 py-4 md:hidden"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1 pb-2">
              {/* Nav links */}
              {NAV_LINKS.map((link) => {
                const hash     = 'hash' in link ? link.hash : undefined
                const isActive = hash
                  ? activeSection === hash
                  : location.pathname === '/' && !activeSection

                if (hash) {
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => scrollTo(hash, true)}
                      className={`rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
                        isActive ? 'bg-white/8 font-medium text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {link.label}
                    </button>
                  )
                }
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`rounded-xl px-4 py-2.5 text-sm transition-colors ${
                      isActive ? 'bg-white/8 font-medium text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}

              {/* Auth + CTA */}
              <div className="mt-3 flex flex-col gap-2 border-t border-white/8 pt-3">
                <Link
                  to="/test/new"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2.5 text-center text-sm font-semibold text-slate-950"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Start Testing
                </Link>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-center text-sm font-medium text-[var(--muted)]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-white/8 px-4 py-2.5 text-center text-sm font-medium text-[var(--text)] ring-1 ring-white/10"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
