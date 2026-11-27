import { motion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useIsDesktop } from '../../hooks/useMediaQuery'

export function MagneticButton({
  children,
  className,
  onClick,
  type = 'button',
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit'
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion()
  const desktop = useIsDesktop()

  return (
    <motion.button
      ref={ref}
      type={type}
      className={className}
      onClick={onClick}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      onPointerMove={(e) => {
        if (reduce || !desktop || !ref.current) return
        const rect = ref.current.getBoundingClientRect()
        const x = e.clientX - rect.left - rect.width / 2
        const y = e.clientY - rect.top - rect.height / 2
        ref.current.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = 'translate(0, 0)'
      }}
    >
      {children}
    </motion.button>
  )
}
