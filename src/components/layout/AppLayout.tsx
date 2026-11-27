import { AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { AnimatedBackground } from '../animations/AnimatedBackground'
import { PageTransition } from '../animations/GlowCard'
import { CursorGlow } from './CursorGlow'
import { ColorVisionFilters } from '../accessibility/ColorVisionFilters'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { ScrollProgress } from './ScrollProgress'

export function AppLayout() {
  const location = useLocation()
  const { newlyUnlocked, clearNewlyUnlocked, theme } = useApp()
  const reduce = useReducedMotion()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }, [location.pathname, reduce])

  useEffect(() => {
    if (!newlyUnlocked.length) return
    const t = window.setTimeout(clearNewlyUnlocked, 4200)
    return () => window.clearTimeout(t)
  }, [newlyUnlocked, clearNewlyUnlocked])

  return (
    <div className="relative min-h-screen">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ColorVisionFilters />
      <AnimatedBackground />
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <main id="main" className="relative z-10 pt-20">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <AnimatePresence>
        {newlyUnlocked[0] && (
          <div
            className="fixed bottom-4 right-4 z-50 glass max-w-sm rounded-2xl p-4"
            role="status"
            aria-live="polite"
          >
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-cyan-400" /> Achievement unlocked
            </p>
            <p className="mt-1 text-sm">{newlyUnlocked[0].title}</p>
            <p className="text-xs text-[var(--muted)]">{newlyUnlocked[0].description}</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
