import { motion } from 'framer-motion'
import { useParallax } from '../../hooks/useParallax'

/** Scroll-driven vertical parallax layer */
export default function Parallax({ children, speed = 48, className = '' }) {
  const { ref, y } = useParallax(speed)

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="absolute inset-0 h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  )
}
