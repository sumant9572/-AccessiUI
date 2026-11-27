import { useApp } from '../../context/AppContext'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { usePointerPosition } from '../../hooks/usePointerPosition'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export function CursorGlow() {
  const { x, y } = usePointerPosition()
  const desktop = useIsDesktop()
  const reduce = useReducedMotion()
  const { settings } = useApp()

  if (!desktop || reduce || !settings.showCustomCursor) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[60] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.18),transparent_65%)]"
      style={{ left: x, top: y }}
    />
  )
}
