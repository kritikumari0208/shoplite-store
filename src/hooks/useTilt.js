import { useCallback, useRef } from 'react'

const MAX_TILT_DEG = 7

let reducedMotion = null
const prefersReducedMotion = () =>
  (reducedMotion ??= window.matchMedia('(prefers-reduced-motion: reduce)')).matches

/**
 * A 3D tilt that follows the mouse, with a moving shine. It only writes CSS
 * variables on the element and never sets React state, so moving the mouse
 * causes no re-renders. It does nothing for touch input or for users who
 * prefer reduced motion.
 */
export function useTilt() {
  const frame = useRef(0)

  const onPointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const el = e.currentTarget
    const { clientX, clientY } = e
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect()
      const x = (clientX - rect.left) / rect.width // 0..1
      const y = (clientY - rect.top) / rect.height // 0..1
      el.style.setProperty('--tilt-x', `${(0.5 - y) * MAX_TILT_DEG * 2}deg`)
      el.style.setProperty('--tilt-y', `${(x - 0.5) * MAX_TILT_DEG * 2}deg`)
      el.style.setProperty('--shine-x', `${x * 100}%`)
      el.style.setProperty('--shine-y', `${y * 100}%`)
      el.dataset.tilting = 'true'
    })
  }, [])

  const onPointerLeave = useCallback((e) => {
    cancelAnimationFrame(frame.current)
    const el = e.currentTarget
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    delete el.dataset.tilting
  }, [])

  return { onPointerMove, onPointerLeave }
}
