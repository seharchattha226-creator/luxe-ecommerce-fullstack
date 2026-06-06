import { motion } from 'framer-motion'
import { Truck, RotateCcw, Leaf, Sparkles, ShieldCheck } from 'lucide-react'

const items = [
  { label: 'Worldwide Shipping', icon: Truck },
  { label: '30-Day Returns', icon: RotateCcw },
  { label: 'Sustainably Sourced', icon: Leaf },
  { label: 'Member-Only Drops', icon: Sparkles },
  { label: 'Authenticity Guaranteed', icon: ShieldCheck },
]

export default function BrandMarquee() {
  const track = [...items, ...items]

  return (
    <div className="relative z-20 bg-[#1A1A1A] overflow-hidden py-10 border-y border-[#2A2A2A]">
      <motion.div
        className="flex w-max gap-24 sm:gap-40 items-center"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {track.map((item, i) => {
          const Icon = item.icon
          return (
            <span
              key={`${item.label}-${i}`}
              className="flex items-center gap-5 text-[11px] sm:text-[12px] font-bold tracking-[0.4em] uppercase text-gray-500 whitespace-nowrap"
            >
              <Icon className="w-5 h-5 text-[#C5A059]" strokeWidth={1.5} />
              {item.label}
              <span className="w-2 h-2 rounded-full bg-[#2A2A2A] ml-16 sm:ml-28" aria-hidden />
            </span>
          )
        })}
      </motion.div>
    </div>
  )
}

