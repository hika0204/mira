import { useEffect, useRef, useState } from 'react'
import { motionDurationMs } from '../../styles/motion'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * motion-spec M05 / R04: animate from the previous value to the new one (dur-slow, ease-out).
 * First render shows the target immediately. Reduced motion shows the target immediately.
 * A new target mid-animation restarts from the value currently on screen.
 */
export function useCountUp(target: number, durationMs: number = motionDurationMs.slow) {
  const [value, setValue] = useState(target)
  const fromRef = useRef(target)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (reduced || fromRef.current === target) {
      fromRef.current = target
      return undefined
    }
    const from = fromRef.current
    const startedAt = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = progress >= 1 ? target : from + (target - from) * eased
      fromRef.current = next
      setValue(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs, reduced])

  return reduced ? target : value
}
