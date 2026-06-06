import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Heart, ShoppingBag, ArrowUpRight } from 'lucide-react'
import { useStore } from '../../store/useStore'

const links = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Shop All' },
  { to: '/products?category=apparel', label: 'Apparel' },
  { to: '/products?category=footwear', label: 'Footwear' },
  { to: '/products?sort=newest', label: 'New In' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
]

export default function MobileMenu({ isOpen, onClose }) {
  const user = useStore((s) => s.user)
  const cartCount = useStore((s) => s.cartCount())
  const wishlist = useStore((s) => s.wishlist)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-[#0a0a0a]/60 backdrop-blur-sm z-[70] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed top-0 left-0 bottom-0 w-[min(340px,88vw)] bg-[#f7f5f0] dark:bg-[#0a0a0a] z-[80] lg:hidden shadow-[0_0_80px_rgba(0,0,0,0.3)] border-r border-[#e0ddd6] dark:border-[#2a2a2a]"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <div className="flex flex-col h-full p-7">
              <div className="flex items-center justify-between mb-10">
                <span className="font-display text-2xl font-bold tracking-[-0.04em] text-[#0a0a0a] dark:text-[#f7f5f0]">
                  LUXE
                </span>
                <button
                  onClick={onClose}
                  className="p-2.5 rounded-full border border-[#e0ddd6] dark:border-[#2a2a2a] hover:bg-[#efede8] dark:hover:bg-[#141414] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-1 flex-1">
                {links.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <NavLink
                      to={link.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        [
                          'flex items-center justify-between px-4 py-4 rounded-2xl text-sm font-semibold uppercase tracking-[0.14em] transition-colors',
                          isActive
                            ? 'bg-[#0a0a0a] text-[#f7f5f0] dark:bg-[#c9a962] dark:text-[#0a0a0a]'
                            : 'text-[#6b6b6b] hover:text-[#0a0a0a] dark:hover:text-[#f7f5f0] hover:bg-[#efede8] dark:hover:bg-[#141414]',
                        ].join(' ')
                      }
                    >
                      {link.label}
                      <ArrowUpRight className="w-4 h-4 opacity-40" />
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="border-t border-[#e0ddd6] dark:border-[#2a2a2a] pt-6 space-y-4">
                <Link
                  to={user ? '/profile' : '/auth'}
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium hover:bg-[#efede8] dark:hover:bg-[#141414] transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span>{user ? 'My Profile' : 'Sign In'}</span>
                </Link>
                <div className="flex gap-6 px-4 text-xs uppercase tracking-[0.2em] text-[#6b6b6b]">
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4" /> {wishlist.length}
                  </span>
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" /> {cartCount}
                  </span>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
