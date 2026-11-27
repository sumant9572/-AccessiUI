import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'

export function useReducedMotion(): boolean {
  const { settings } = useApp()
  const [system, setSystem] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setSystem(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  if (settings.reducedMotion === true) return true
  if (settings.reducedMotion === false) return false
  return system
}
