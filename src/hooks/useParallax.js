import { useRef } from 'react'
import { useScroll, useTransform } from 'framer-motion'

const defaultOffset = ['start end', 'end start']

/**
 * Scroll-linked transforms for subtle parallax layers.
 * @param {number} distance — pixel travel at full scroll through viewport
 */
export function useParallax(distance = 80, offset = defaultOffset) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance])

  return { ref, y, scrollYProgress }
}

export function useHeroParallax() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '8%'])
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  return { ref, bgY, contentY, opacity }
}
