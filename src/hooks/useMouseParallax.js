import { useRef, useCallback } from 'react'
import { useMotionValue, useSpring } from 'framer-motion'

/**
 * Pointer-driven parallax for cinematic hero layers.
 * Returns normalized motion values (-1 to 1) with spring smoothing.
 */
export function useMouseParallax(stiffness = 120, damping = 22) {
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const x = useSpring(mx, { stiffness, damping })
  const y = useSpring(my, { stiffness, damping })

  const onMove = useCallback(
    (e) => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const px = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const py = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      mx.set(px)
      my.set(py)
    },
    [mx, my]
  )

  const onLeave = useCallback(() => {
    mx.set(0)
    my.set(0)
  }, [mx, my])

  return { ref, x, y, onMove, onLeave }
}
