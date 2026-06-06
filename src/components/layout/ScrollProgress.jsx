import { motion, useScroll, useTransform } from 'framer-motion'

/** Top-of-page scroll progress — GPU transform, no React state on scroll */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <motion.div
      className="cinematic-scroll-progress"
      style={{ scaleX, transformOrigin: '0% 50%' }}
    />
  )
}
