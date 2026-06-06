import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

/** Hero background layer — JPG with SVG fallback on load error */
export default function HeroSlideImage({ slide, isActive }) {
  const [src, setSrc] = useState(slide.image)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setSrc(slide.image)
    setFailed(false)
  }, [slide.id, slide.image])

  return (
    <motion.div
      className="absolute inset-0"
      style={{ zIndex: isActive ? 1 : 0 }}
      initial={false}
      animate={{ opacity: isActive ? 1 : 0 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden={!isActive}
    >
      <motion.img
        src={src}
        alt=""
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        initial={false}
        animate={{ scale: isActive && !failed ? 1.06 : 1 }}
        transition={{ duration: 8, ease: 'linear' }}
        onError={() => {
          if (src !== slide.fallback) {
            setSrc(slide.fallback)
            setFailed(true)
          }
        }}
      />
    </motion.div>
  )
}
