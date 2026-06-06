import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

function SectionParallaxOrbs({ containerRef }) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })
  const orbY1 = useTransform(scrollYProgress, [0, 1], ['-8%', '12%'])
  const orbY2 = useTransform(scrollYProgress, [0, 1], ['6%', '-10%'])

  return (
    <>
      <motion.div
        style={{ y: orbY1 }}
        className="premium-glow premium-glow-warm w-[min(85vw,480px)] h-[min(85vw,480px)] -top-24 -right-16 opacity-50 pointer-events-none"
        aria-hidden
      />
      <motion.div
        style={{ y: orbY2 }}
        className="premium-glow premium-glow-cool w-[min(70vw,360px)] h-[min(70vw,360px)] bottom-0 left-0 -translate-x-1/4 translate-y-1/3 opacity-40 pointer-events-none"
        aria-hidden
      />
    </>
  )
}

/**
 * Section wrapper with depth layers and optional parallax orbs.
 */
export default function CinematicSection({
  children,
  className = '',
  surface = '',
  divider = false,
  layers = true,
  parallaxOrbs = false,
  pad = true,
  ...rest
}) {
  const ref = useRef(null)

  return (
    <section
      ref={ref}
      {...rest}
      className={[
        'cinematic-section premium-section',
        divider ? 'premium-divider' : '',
        surface,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {layers && (
        <>
          <div className="cinematic-grain" aria-hidden />
          <div className="cinematic-vignette" aria-hidden />
        </>
      )}

      {parallaxOrbs && <SectionParallaxOrbs containerRef={ref} />}

      <div
        className={[
          'cinematic-section-content premium-section-inner',
          pad ? 'premium-section-pad' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </div>
    </section>
  )
}
