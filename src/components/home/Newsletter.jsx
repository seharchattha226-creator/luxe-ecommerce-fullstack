import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, Check, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import CinematicSection from '../motion/CinematicSection'
import ScrollReveal from '../motion/ScrollReveal'

const perks = [
  {
    title: 'Early access',
    desc: 'Shop new collections 48 hours before public release.',
  },
  {
    title: 'Member pricing',
    desc: 'Exclusive offers and private sale invitations.',
  },
  {
    title: 'Style editorial',
    desc: 'Curated lookbooks and seasonal guides, weekly.',
  },
]

const ease = [0.22, 1, 0.36, 1]

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease },
  },
}

function FloatingOrb({ className }) {
  return (
    <motion.div
      className={`insider-orb ${className}`}
      aria-hidden
      animate={{
        y: [0, -18, 0],
        scale: [1, 1.05, 1],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  )
}

export default function Newsletter() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success('Welcome to LUXE Club.')
    setEmail('')
  }

  return (
    <section className="bg-[#FDFCFB] dark:bg-black section-padding border-y border-[#E5E1DA] dark:border-gray-900">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="premium-eyebrow mb-6 block">
              The Insider
            </span>
            <h2 className="premium-heading mb-8">
              Subscribe to the <span className="italic">Luxe Edit</span>
            </h2>
            <p className="premium-subtitle mb-12">
              Receive exclusive access to new collections, private sales, and seasonal editorials.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-lg">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-white dark:bg-gray-900 border border-[#E5E1DA] dark:border-gray-800 rounded-full px-8 py-4.5 text-sm focus:outline-none focus:border-[#C5A059] transition-colors font-medium"
                required
              />
              <button
                type="submit"
                className="btn-luxury btn-luxury-primary"
              >
                Join Now
              </button>
            </form>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {perks.map((perk) => (
              <div key={perk.title} className="p-10 rounded-[2rem] bg-white dark:bg-gray-900 border border-[#E5E1DA] dark:border-gray-800 shadow-sm transition-all duration-500 hover:border-[#C5A059]/20 hover:shadow-xl">
                <h3 className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#1A1A1A] dark:text-white mb-4">
                  {perk.title}
                </h3>
                <p className="text-xs text-[#666666] dark:text-gray-400 leading-relaxed font-medium">
                  {perk.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
