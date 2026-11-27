/**
 * InteractiveCanvas
 *
 * A fullscreen canvas layer that renders:
 *   • A dot-grid that rotates and zooms as you scroll (scroll-tied transform)
 *   • 60+ particles that repel from the cursor with spring-inertia physics
 *   • Faint connection lines between nearby particles (constellation effect)
 *   • Ripple rings that spawn at the cursor when the user clicks
 *
 * All rendering is done in a single requestAnimationFrame loop with no
 * React re-renders after mount — keeping it at 60 fps with zero overhead.
 *
 * Reduced-motion: the component returns null entirely.
 */

import { useEffect, useRef } from 'react'
import { useApp } from '../../context/AppContext'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Particle {
  x: number
  y: number
  originX: number
  originY: number
  vx: number
  vy: number
  radius: number
  color: string
  alpha: number
}

interface Ripple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
}

// ── Constants ─────────────────────────────────────────────────────────────────
const PARTICLE_COUNT = 72
const REPULSION_RADIUS = 130       // px — how far the cursor pushes particles
const REPULSION_STRENGTH = 5.8     // force multiplier
const RETURN_SPRING = 0.055        // how fast particles snap back to origin
const FRICTION = 0.82              // velocity damping per frame
const CONNECTION_DIST = 120        // px — max distance to draw a line between particles
const SCROLL_ROTATE_FACTOR = 0.018 // deg per scroll px
const SCROLL_ZOOM_FACTOR = 0.00028 // scale per scroll px
const RIPPLE_EXPAND = 3.2          // px per frame a ripple grows
const RIPPLE_FADE = 0.022          // alpha lost per frame

const COLORS = [
  'rgba(124, 92, 255,',  // violet
  'rgba(34, 211, 238,',  // cyan
  'rgba(244, 114, 182,', // pink
  'rgba(167, 139, 250,', // purple-light
]

// ── Helpers ───────────────────────────────────────────────────────────────────
function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function makeParticle(w: number, h: number): Particle {
  // Scatter across a grid-like pattern with jitter so coverage is even
  const col = Math.floor(Math.random() * 9)
  const row = Math.floor(Math.random() * 8)
  const x = (col / 8) * w + (Math.random() - 0.5) * (w / 8)
  const y = (row / 7) * h + (Math.random() - 0.5) * (h / 7)
  return {
    x, y,
    originX: x,
    originY: y,
    vx: 0,
    vy: 0,
    radius: 1.2 + Math.random() * 1.6,
    color: randomChoice(COLORS),
    alpha: 0.35 + Math.random() * 0.45,
  }
}

// ── Component ─────────────────────────────────────────────────────────────────
export function InteractiveCanvas() {
  // Only suppress if the user has EXPLICITLY set reduced-motion in app settings.
  // The OS-level prefers-reduced-motion media query is intentionally ignored here
  // so the canvas runs by default on all machines (including Windows where the
  // OS flag is often on). Users can still disable it via Settings → Motion.
  const { settings } = useApp()
  const skip = settings.reducedMotion === true
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (skip) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // ── State (mutable refs, never triggers re-render) ──
    let w = window.innerWidth
    let h = window.innerHeight
    let mouseX = w / 2
    let mouseY = h / 2
    let scrollY = window.scrollY
    let particles: Particle[] = []
    const ripples: Ripple[] = []
    let rafId = 0

    // ── Sizing ──────────────────────────────────────────
    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      // Use device pixel ratio for crisp rendering on retina screens
      const dpr = Math.min(window.devicePixelRatio ?? 1, 2)
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.scale(dpr, dpr)
      // Re-scatter particles on resize so they don't cluster
      particles = Array.from({ length: PARTICLE_COUNT }, () => makeParticle(w, h))
    }
    resize()

    // ── Event listeners ─────────────────────────────────
    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    const onClick = (e: MouseEvent) => {
      const colors = ['rgba(124,92,255,', 'rgba(34,211,238,', 'rgba(244,114,182,']
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        maxRadius: 90 + Math.random() * 60,
        alpha: 0.55,
        color: randomChoice(colors),
      })
      // Also spawn a smaller secondary ripple with slight offset
      ripples.push({
        x: e.clientX + (Math.random() - 0.5) * 20,
        y: e.clientY + (Math.random() - 0.5) * 20,
        radius: 2,
        maxRadius: 50 + Math.random() * 30,
        alpha: 0.35,
        color: randomChoice(colors),
      })
    }

    const onScroll = () => { scrollY = window.scrollY }
    const onResize = () => { ctx.resetTransform(); resize() }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('click', onClick)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    // ── Draw grid (scroll-tied rotation + zoom) ──────────
    function drawGrid() {
      const angle = scrollY * SCROLL_ROTATE_FACTOR
      const scale = 1 + scrollY * SCROLL_ZOOM_FACTOR

      ctx.save()
      // Pivot at centre of viewport
      ctx.translate(w / 2, h / 2)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.scale(scale, scale)
      ctx.translate(-w / 2, -h / 2)

      const spacing = 52
      const cols = Math.ceil(w / spacing) + 4
      const rows = Math.ceil(h / spacing) + 4
      const offX = (w % spacing) / 2
      const offY = (h % spacing) / 2

      ctx.strokeStyle = 'rgba(255,255,255,0.055)'
      ctx.lineWidth = 0.5

      for (let c = -2; c <= cols; c++) {
        const x = offX + c * spacing
        ctx.beginPath()
        ctx.moveTo(x, -spacing * 2)
        ctx.lineTo(x, h + spacing * 2)
        ctx.stroke()
      }
      for (let r = -2; r <= rows; r++) {
        const y = offY + r * spacing
        ctx.beginPath()
        ctx.moveTo(-spacing * 2, y)
        ctx.lineTo(w + spacing * 2, y)
        ctx.stroke()
      }

      // Grid intersection dots
      ctx.fillStyle = 'rgba(255,255,255,0.09)'
      for (let c = -2; c <= cols; c++) {
        for (let r = -2; r <= rows; r++) {
          const x = offX + c * spacing
          const y = offY + r * spacing
          ctx.beginPath()
          ctx.arc(x, y, 1, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.restore()
    }

    // ── Draw connection lines ────────────────────────────
    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < CONNECTION_DIST) {
            const opacity = (1 - dist / CONNECTION_DIST) * 0.18
            ctx.strokeStyle = `rgba(167,139,250,${opacity})`
            ctx.lineWidth = 0.6
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
          }
        }
      }
    }

    // ── Draw & update particles ──────────────────────────
    function updateParticles() {
      for (const p of particles) {
        const dx = p.x - mouseX
        const dy = p.y - mouseY
        const distSq = dx * dx + dy * dy
        const dist = Math.sqrt(distSq)

        // Repulsion: push particle away from cursor
        if (dist < REPULSION_RADIUS && dist > 0) {
          const force = (REPULSION_RADIUS - dist) / REPULSION_RADIUS
          p.vx += (dx / dist) * force * REPULSION_STRENGTH
          p.vy += (dy / dist) * force * REPULSION_STRENGTH
        }

        // Spring return to origin
        p.vx += (p.originX - p.x) * RETURN_SPRING
        p.vy += (p.originY - p.y) * RETURN_SPRING

        // Friction
        p.vx *= FRICTION
        p.vy *= FRICTION

        // Integrate
        p.x += p.vx
        p.y += p.vy

        // Draw core dot
        const glowAlpha = Math.min(p.alpha + Math.abs(p.vx + p.vy) * 0.04, 0.95)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `${p.color}${glowAlpha})`
        ctx.fill()

        // Glow halo when displaced — drawn as a separate path
        const displacement = Math.sqrt(
          (p.x - p.originX) ** 2 + (p.y - p.originY) ** 2,
        )
        if (displacement > 4) {
          const glowRadius = p.radius + displacement * 0.18
          const grad = ctx.createRadialGradient(p.x, p.y, p.radius * 0.5, p.x, p.y, glowRadius)
          grad.addColorStop(0, `${p.color}${glowAlpha * 0.9})`)
          grad.addColorStop(1, `${p.color}0)`)
          ctx.beginPath()
          ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2)
          ctx.fillStyle = grad
          ctx.fill()
        }
      }
    }

    // ── Draw ripples ─────────────────────────────────────
    function updateRipples() {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.radius += RIPPLE_EXPAND * (1 - r.radius / r.maxRadius) + 1
        r.alpha -= RIPPLE_FADE
        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `${r.color}${r.alpha})`
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Inner ring (tighter, brighter)
        if (r.radius > 10) {
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius * 0.55, 0, Math.PI * 2)
          ctx.strokeStyle = `${r.color}${r.alpha * 0.5})`
          ctx.lineWidth = 0.6
          ctx.stroke()
        }
      }
    }

    // ── Draw cursor aura ─────────────────────────────────
    function drawCursorAura() {
      const grad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, REPULSION_RADIUS)
      grad.addColorStop(0, 'rgba(124,92,255,0.07)')
      grad.addColorStop(0.5, 'rgba(34,211,238,0.03)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(mouseX, mouseY, REPULSION_RADIUS, 0, Math.PI * 2)
      ctx.fill()
    }

    // ── Main loop ────────────────────────────────────────
    function frame() {
      ctx.clearRect(0, 0, w, h)

      drawGrid()
      drawCursorAura()
      drawConnections()
      updateParticles()
      updateRipples()

      rafId = requestAnimationFrame(frame)
    }

    rafId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [skip])

  if (skip) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="bg-canvas"
    />
  )
}
