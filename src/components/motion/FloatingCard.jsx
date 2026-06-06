import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

const depthShadow = {
  sm: 'shadow-[0_12px_40px_-12px_rgba(28,25,23,0.12)] dark:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]',
  md: 'shadow-[0_20px_60px_-18px_rgba(28,25,23,0.18)] dark:shadow-[0_20px_60px_-18px_rgba(0,0,0,0.45)]',
  lg: 'shadow-[0_32px_80px_-24px_rgba(28,25,23,0.22)] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.55)]',
}

/**
 * Card with 3D tilt on pointer and lift on hover — cinematic floating depth.
 */
export default function FloatingCard({
  children,
  className = '',
  depth = 'md',
  tilt = true,
  lift = 10,
}) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), {
    stiffness: 280,
    damping: 24,
  })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), {
    stiffness: 280,
    damping: 24,
  })

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const handleMove = (e) => {
    if (!tilt || prefersReduced || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    x.set(px)
    y.set(py)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={['floating-card-perspective', className].filter(Boolean).join(' ')}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX: tilt ? rotateX : 0,
        rotateY: tilt ? rotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ y: -lift }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className={[
          'floating-card-inner h-full w-full',
          depthShadow[depth] ?? depthShadow.md,
        ].join(' ')}
      >
        {children}
      </div>
    </motion.div>
  )
}
