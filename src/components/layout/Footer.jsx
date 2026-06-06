import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import ScrollReveal from '../motion/ScrollReveal'

function SocialIcon({ name }) {
  const paths = {
    instagram: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    ),
    twitter: <path d="M22 4s-.7 2.1-2 3.4c1.6 1.4 3.3 4.2 3.3 4.2s-1.4 2.8-4 4.2c-2.6 1.4-5.5 1.2-5.5 1.2L2 20l3.5-6.5s-2.5-5 1-8.5S14 2 14 2l8 2z" />,
    youtube: (
      <>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
      </>
    ),
    linkedin: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
      aria-hidden
    >
      {paths[name]}
    </svg>
  )
}

const footerLinks = {
  Shop: [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'All Objects' },
    { to: '/products?sort=newest', label: 'New Arrivals' },
    { to: '/products?sort=featured', label: 'Featured' },
  ],
  Categories: [
    { to: '/products?category=apparel', label: 'Apparel' },
    { to: '/products?category=footwear', label: 'Footwear' },
    { to: '/products?category=accessories', label: 'Accessories' },
    { to: '/products?category=home', label: 'Home & Living' },
  ],
  Company: [
    { to: '/', label: 'Our Story' },
    { to: '/', label: 'Careers' },
    { to: '/', label: 'Sustainability' },
    { to: '/', label: 'Press' },
  ],
  Support: [
    { to: '/', label: 'Contact' },
    { to: '/', label: 'Shipping' },
    { to: '/', label: 'Returns' },
    { to: '/', label: 'FAQ' },
  ],
}

const social = [
  { href: 'https://instagram.com', label: 'Instagram', icon: 'instagram' },
  { href: 'https://twitter.com', label: 'Twitter', icon: 'twitter' },
  { href: 'https://youtube.com', label: 'YouTube', icon: 'youtube' },
  { href: 'https://linkedin.com', label: 'LinkedIn', icon: 'linkedin' },
  { href: 'mailto:hello@luxe.com', label: 'Email', icon: 'mail' },
]

const ease = [0.16, 1, 0.3, 1]

const colVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.7, ease },
  }),
}

export default function Footer() {
  const [email, setEmail] = useState('')

  const handleNewsletter = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success('Welcome to the circle.')
    setEmail('')
  }

  return (
    <footer className="bg-[#1A1A1A] text-white pt-24 pb-12 px-5 sm:px-8 lg:px-12 border-t border-[#2A2A2A]">
      <div className="max-w-[90rem] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 mb-24">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block mb-8">
              <span className="font-display text-4xl font-bold tracking-tighter">LUXE<span className="text-[#C5A059]">.</span></span>
            </Link>
            <p className="text-gray-400 max-w-xs text-[15px] leading-relaxed mb-10 font-medium">
              Cinematic luxury ecommerce. Curated fashion, objects, and modern living for the discerning individual.
            </p>
            <form onSubmit={handleNewsletter} className="max-w-sm">
              <div className="relative group">
                <input
                  type="email"
                  placeholder="Join our newsletter"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-700 py-3 text-sm focus:outline-none focus:border-[#C5A059] transition-colors placeholder:text-gray-600 font-medium"
                />
                <button
                  type="submit"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#C5A059] transition-colors"
                  aria-label="Subscribe"
                >
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-12">
              {Object.entries(footerLinks).map(([title, links]) => (
                <div key={title}>
                  <h4 className="text-[10px] uppercase tracking-[0.4em] font-bold text-[#C5A059] mb-8">
                    {title}
                  </h4>
                  <ul className="space-y-4">
                    {links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          className="text-[14px] text-gray-400 hover:text-white transition-colors font-medium"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-[#2A2A2A] flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex gap-10">
            {social.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className="text-gray-500 hover:text-[#C5A059] transition-colors"
                aria-label={s.label}
              >
                {s.icon === 'mail' ? <Mail className="w-5 h-5" /> : <SocialIcon name={s.icon} />}
              </a>
            ))}
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-600 font-bold">
            &copy; {new Date().getFullYear()} LUXE Global. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
