/**
 * AnimatedBackground
 *
 * Stacked fixed layers (back → front):
 *   1. InteractiveCanvas   — canvas: dot-grid (scroll-rotate + zoom) + repulsion
 *                            particles + click ripples
 *   2. GradientBlobs       — three large blurred orbs that spring-follow the cursor
 *   3. NoiseOverlay        — SVG fractal-noise grain texture (mix-blend: overlay)
 *   4. Vignette            — subtle radial dark edge to ground content
 *
 * The grid and noise are at z-0; blobs at z-0 too so they sit behind page content
 * (main is z-10). Nothing here is pointer-interactive — all layers are
 * pointer-events:none so they never steal clicks.
 */

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { InteractiveCanvas } from './InteractiveCanvas'

// ── Blob layer ────────────────────────────────────────────────────────────────
function GradientBlobs() {
  // Same policy as InteractiveCanvas: only respect explicit app-level setting,
  // not the OS media query (which is often 'on' by default on Windows).
  const { settings } = useApp()
  const reduce = settings.reducedMotion === true

  const rawX = useMotionValue(0.5)
  const rawY = useMotionValue(0.5)

  // Each blob maps the same pointer input to different pixel offsets
  // — intentionally asymmetric so they separate as you move the cursor.
  const blobX1 = useTransform(rawX, [0, 1], [-110, 110])
  const blobY1 = useTransform(rawY, [0, 1], [-80,  80])
  const blobX2 = useTransform(rawX, [0, 1], [90, -110])
  const blobY2 = useTransform(rawY, [0, 1], [-60,  100])
  const blobX3 = useTransform(rawX, [0, 1], [-70,  90])
  const blobY3 = useTransform(rawY, [0, 1], [60,  -80])

  const x1 = useSpring(blobX1, { stiffness: 22, damping: 28, mass: 1.2 })
  const y1 = useSpring(blobY1, { stiffness: 22, damping: 28, mass: 1.2 })
  const x2 = useSpring(blobX2, { stiffness: 14, damping: 22, mass: 1.5 })
  const y2 = useSpring(blobY2, { stiffness: 14, damping: 22, mass: 1.5 })
  const x3 = useSpring(blobX3, { stiffness: 8,  damping: 18, mass: 2.0 })
  const y3 = useSpring(blobY3, { stiffness: 8,  damping: 18, mass: 2.0 })

  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX / window.innerWidth)
      rawY.set(e.clientY / window.innerHeight)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, rawX, rawY])

  if (reduce) {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 top-[-10%] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(124,92,255,0.32),transparent_62%)] blur-3xl" />
        <div className="absolute right-[-12%] top-[10%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.20),transparent_64%)] blur-3xl" />
        <div className="absolute bottom-[-18%] left-[20%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.14),transparent_64%)] blur-3xl" />
      </div>
    )
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Violet — fastest spring, leads the cursor */}
      <motion.div
        className="absolute h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(124,92,255,0.32),transparent_62%)] blur-3xl"
        style={{ left: '-6rem', top: '-10%', x: x1, y: y1 }}
      />
      {/* Cyan — medium lag, drifts counter to violet */}
      <motion.div
        className="absolute h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.22),transparent_64%)] blur-3xl"
        style={{ right: '-12%', top: '10%', x: x2, y: y2 }}
      />
      {/* Pink — slowest, large ambient presence */}
      <motion.div
        className="absolute h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.16),transparent_64%)] blur-3xl"
        style={{ bottom: '-18%', left: '20%', x: x3, y: y3 }}
      />
    </div>
  )
}

// ── Noise grain overlay ───────────────────────────────────────────────────────
function NoiseOverlay() {
  return <div className="grain" aria-hidden="true" />
}

// ── Vignette: darkens edges so content is more readable ──────────────────────
function Vignette() {
  return <div className="bg-vignette" aria-hidden="true" />
}

// ── Public sub-components (still exported for other uses) ─────────────────────
export function GlowOrb({ className }: { className?: string }) {
  const { settings } = useApp()
  const reduce = settings.reducedMotion === true
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.45),transparent_65%)] blur-2xl ${reduce ? '' : 'drift'} ${className ?? ''}`}
    />
  )
}

export function GridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-[0.18]"
      style={{
        backgroundImage:
          'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
        maskImage: 'radial-gradient(circle at 50% 20%, black, transparent 70%)',
      }}
    />
  )
}

// ── Composite export ──────────────────────────────────────────────────────────
export function AnimatedBackground() {
  return (
    <>
      {/* Canvas layer: particle field + repulsion + ripples + scroll-grid */}
      <InteractiveCanvas />
      {/* Soft colour blobs that spring-follow the cursor */}
      <GradientBlobs />
      {/* Film-grain texture */}
      <NoiseOverlay />
      {/* Edge darkening */}
      <Vignette />
    </>
  )
}
