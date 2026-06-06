import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import testimonials from '../../data/testimonials.json'
import SectionHeading from '../ui/SectionHeading'
import CinematicSection from '../motion/CinematicSection'
import FloatingCard from '../motion/FloatingCard'
import ScrollReveal from '../motion/ScrollReveal'

const ease = [0.16, 1, 0.3, 1]
const AUTO_INTERVAL = 6000

const stats = [
  { value: '12K+', label: 'Happy customers' },
  { value: '4.9', label: 'Average rating' },
  { value: '98%', label: 'Would recommend' },
]

export default function Testimonials() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      setActive((a) => (a + 1) % testimonials.length)
    }, AUTO_INTERVAL)
    return () => clearInterval(t)
  }, [])

  const featured = testimonials[active]
  const others = testimonials.filter((_, i) => i !== active).slice(0, 2)

  return (
    <section className="bg-black py-24 sm:py-32" aria-labelledby="testimonials-heading">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-12 mb-16 sm:mb-20 lg:mb-24">
          <SectionHeading
            dark
            eyebrow="04 — Community"
            title="Loved by"
            titleAccent="Our Circle"
            description="Stories from those who define modern luxury — authenticity, craft, and quiet confidence."
            className="flex-1"
          />

          <div className="flex flex-wrap gap-12 sm:gap-16 p-10 rounded-[2.5rem] bg-gray-900/50 border border-gray-800 backdrop-blur-xl">
            {stats.map((stat, i) => (
              <div key={stat.label}>
                <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">{stat.value}</p>
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-500 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={featured.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease }}
                  className="relative min-h-[400px] sm:min-h-[480px] flex flex-col justify-between p-12 sm:p-16 rounded-[3rem] bg-gray-900 border border-gray-800 overflow-hidden group"
                >
                  <Quote className="w-16 h-16 text-gray-800" aria-hidden />
                  
                  <blockquote className="relative z-10">
                    <p className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.1] text-white italic">
                      &ldquo;{featured.text}&rdquo;
                    </p>
                  </blockquote>

                  <figcaption className="relative z-10 flex items-center gap-5 pt-10 border-t border-gray-800">
                    <img
                      src={featured.avatar}
                      alt=""
                      className="w-16 h-16 rounded-full object-cover grayscale"
                    />
                    <div>
                      <cite className="not-italic font-display text-lg font-bold text-white">
                        {featured.name}
                      </cite>
                      <p className="text-[11px] uppercase tracking-widest font-bold text-gray-500 mt-1">
                        {featured.role}
                      </p>
                    </div>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>

              <div className="flex items-center justify-between mt-8 px-4">
                <div className="flex gap-2.5">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActive(i)}
                      className={`h-1 rounded-full transition-all duration-500 ${
                        i === active ? 'w-12 bg-white' : 'w-4 bg-gray-800 hover:bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setActive((a) => (a - 1 + testimonials.length) % testimonials.length)}
                    className="p-4 rounded-full border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActive((a) => (a + 1) % testimonials.length)}
                    className="p-4 rounded-full border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-8">
            {others.map((item) => (
              <figure
                key={item.id}
                className="flex-1 p-8 sm:p-10 rounded-[2.5rem] bg-gray-900/40 border border-gray-800 backdrop-blur-sm flex flex-col justify-between"
              >
                <blockquote className="text-gray-400 text-lg leading-relaxed italic mb-8">
                  &ldquo;{item.text}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-4 pt-6 border-t border-gray-800">
                  <img
                    src={item.avatar}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover grayscale"
                  />
                  <div>
                    <cite className="not-italic font-display font-bold text-white uppercase tracking-tight">
                      {item.name}
                    </cite>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-500 mt-1">
                      {item.role}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

