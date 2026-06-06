import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useTransform } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import PremiumButton from '../ui/PremiumButton'
import HeroSlideImage from './HeroSlideImage'
import { heroSlides } from '../../data/heroSlides'
import { useHeroParallax } from '../../hooks/useParallax'
import { useMouseParallax } from '../../hooks/useMouseParallax'

const SLIDE_DURATION = 7000
const ease = [0.16, 1, 0.3, 1]

export default function Hero() {
  const [current, setCurrent] = useState(0)
  const { ref: scrollRef, bgY, contentY, opacity } = useHeroParallax()
  const { ref: mouseRef, x: mx, y: my, onMove, onLeave } = useMouseParallax()

  const contentShiftX = useTransform(mx, [-1, 1], [-8, 8])
  const orbX = useTransform(mx, [-1, 1], [-30, 30])

  const goTo = useCallback((index) => {
    setCurrent((index + heroSlides.length) % heroSlides.length)
  }, [])

  const next = useCallback(() => goTo(current + 1), [current, goTo])

  useEffect(() => {
    const timer = setInterval(next, SLIDE_DURATION)
    return () => clearInterval(timer)
  }, [next])

  const slide = heroSlides[current]

  useEffect(() => {
    mouseRef.current = scrollRef.current
  }, [scrollRef, mouseRef])

  return (
    <section
      ref={scrollRef}
      className="cinematic-hero"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label="Hero"
    >
      <motion.div className="cinematic-hero-bg" style={{ y: bgY }}>
        <div className="absolute inset-0">
          {heroSlides.map((s, i) => (
            <HeroSlideImage key={s.id} slide={s} isActive={i === current} />
          ))}
        </div>
      </motion.div>

      <div className="cinematic-hero-grid" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a]/90 via-[#0a0a0a]/50 to-[#0a0a0a]/30 z-[2] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/40 z-[2] pointer-events-none" />
      <div className="cinematic-hero-fade z-[2]" />
      <div className="cinematic-grain z-[3]" aria-hidden />

      <motion.div
        style={{ x: orbX }}
        className="cinematic-hero-orb w-[min(80vw,500px)] h-[min(80vw,500px)] top-[-10%] right-[-15%] z-[1]"
        aria-hidden
      />
      <motion.div
        style={{ y: bgY }}
        className="cinematic-hero-orb cinematic-hero-orb-cool w-[min(55vw,320px)] h-[min(55vw,320px)] bottom-[20%] left-[-12%] z-[1]"
        aria-hidden
      />

      <motion.div
        style={{ y: contentY, x: contentShiftX, opacity }}
        className="cinematic-hero-content w-full max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12 pb-32 sm:pb-28 pt-32 sm:pt-36 lg:pt-40"
      >
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-end">
          <div className="lg:col-span-7 xl:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 48, filter: 'blur(12px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -24, filter: 'blur(8px)' }}
                transition={{ duration: 0.8, ease }}
              >
                <motion.span
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-3 mb-8"
                >
                  <span className="text-[11px] uppercase tracking-[0.4em] font-bold text-white bg-white/10 backdrop-blur-md px-5 py-2 rounded-full border border-white/20 shadow-lg">
                    {slide.tag}
                  </span>
                  <span className="h-px w-14 bg-[#C5A059]" aria-hidden />
                  <span className="text-[11px] uppercase tracking-[0.3em] text-gray-300 font-bold">
                    FW / 26
                  </span>
                </motion.span>

                <h1 className="font-editorial text-[3.5rem] sm:text-[5rem] lg:text-[6.5rem] xl:text-[7.5rem] font-medium text-white leading-[1] tracking-tight text-balance">
                  {slide.title}
                </h1>

                <p className="mt-8 text-base sm:text-lg text-[#b8b5b0] max-w-xl leading-relaxed font-normal">
                  {slide.subtitle}
                </p>

                <div className="mt-12 flex flex-wrap gap-5">
                  <Link
                    to={slide.primaryCta.to}
                    className="btn-luxury btn-luxury-primary"
                  >
                    {slide.primaryCta.label}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={slide.secondaryCta.to}
                    className="btn-luxury btn-luxury-outline !text-white !border-white/30 hover:!border-white"
                  >
                    {slide.secondaryCta.label}
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col items-end gap-8"
          >
            <div className="glass-dark rounded-3xl p-6 w-full max-w-xs">
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#c9a962] mb-3">
                The edit
              </p>
              <p className="font-editorial text-2xl italic text-[#f7f5f0] leading-snug">
                Where restraint meets desire.
              </p>
              <div className="mt-5 flex justify-between text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
                <span>Free shipping $150+</span>
                <span>30-day returns</span>
              </div>
            </div>

            <div className="flex gap-10 text-[#f7f5f0]">
              {[
                { v: '12K+', l: 'Members' },
                { v: '4.9', l: 'Rating' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-3xl font-bold tabular-nums">{s.v}</p>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#6b6b6b] mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Slide controls */}
      <motion.div
        style={{ opacity }}
        className="absolute bottom-8 sm:bottom-12 left-0 right-0 z-10 max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-4">
            {heroSlides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Slide ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
                className="group relative flex flex-col items-start gap-2"
              >
                <span
                  className={`h-[2px] rounded-full transition-all duration-700 ${
                    i === current
                      ? 'w-16 bg-[#c9a962]'
                      : 'w-8 bg-white/20 group-hover:bg-white/40'
                  }`}
                />
                <span
                  className={`text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    i === current ? 'text-[#f7f5f0]' : 'text-[#6b6b6b]'
                  }`}
                >
                  0{i + 1}
                </span>
              </button>
            ))}
          </div>

          <motion.a
            href="#featured"
            className="hidden sm:flex flex-col items-center gap-2 text-[#6b6b6b] hover:text-[#c9a962] transition-colors"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            aria-label="Scroll to collections"
          >
            <span className="text-[10px] uppercase tracking-[0.28em]">Explore</span>
            <ChevronDown className="w-4 h-4" />
          </motion.a>
        </div>
      </motion.div>
    </section>
  )
}
