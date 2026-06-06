import { useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ShoppingBag, Heart, User, Sun, Moon, Menu } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { useStickyHeader } from '../../hooks/useStickyHeader'
import MobileMenu from './MobileMenu'

const navLinks = [
  { to: '/products', label: 'Shop' },
  { to: '/products?category=apparel', label: 'Apparel' },
  { to: '/products?category=footwear', label: 'Footwear' },
  { to: '/products?sort=newest', label: 'New In' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const isSticky = useStickyHeader(60)
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const overHero = isHome && !isSticky

  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const cartCount = useStore((s) => s.cartCount())
  const wishlist = useStore((s) => s.wishlist)
  const user = useStore((s) => s.user)

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const iconClass = overHero
    ? 'text-white hover:bg-white/10 border-white/10'
    : 'text-[#1A1A1A] dark:text-white hover:bg-[#F5F2ED] dark:hover:bg-gray-900 border-[#E5E1DA] dark:border-gray-800'

  const navClass = ({ isActive }) => {
    const base = 'relative text-[11px] font-bold uppercase tracking-[0.25em] transition-all duration-300'
    if (overHero) {
      return `${base} ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`
    }
    return `${base} ${
      isActive
        ? 'text-[#C5A059]'
        : 'text-[#666666] dark:text-gray-400 hover:text-[#1A1A1A] dark:hover:text-white'
    }`
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 lg:px-12 pt-6">
        <motion.nav
          layout
          className={`mx-auto max-w-[90rem] flex items-center justify-between gap-6 px-8 py-5 rounded-full border transition-all duration-500 ${
            isSticky 
              ? 'bg-white/90 dark:bg-black/90 backdrop-blur-xl border-[#E5E1DA] dark:border-gray-800 shadow-lg shadow-black/5' 
              : overHero 
                ? 'bg-transparent border-transparent' 
                : 'bg-white/80 dark:bg-black/80 backdrop-blur-xl border-[#E5E1DA] dark:border-gray-800'
          }`}
        >
          <div className="flex items-center gap-4 lg:gap-14">
            <button
              className={`lg:hidden p-2.5 rounded-full border transition-all duration-300 ${iconClass}`}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" className="group flex-shrink-0">
              <span
                className={`font-display text-2xl sm:text-3xl font-bold tracking-tighter transition-colors ${
                  overHero ? 'text-white' : 'text-[#1A1A1A] dark:text-white'
                }`}
              >
                LUXE<span className="text-[#C5A059]">.</span>
              </span>
            </Link>

            <div className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={navClass}>
                  {({ isActive }) => (
                    <>
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-[#C5A059]"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>


          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-[220px] lg:max-w-[280px] mx-4">
            <div className="relative w-full">
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                  overHero ? 'text-[#6b6b6b]' : 'text-[#6b6b6b]'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collection"
                className={`w-full pl-11 pr-4 py-2.5 rounded-full text-sm border transition-all focus:outline-none focus:ring-1 focus:ring-[#c9a962]/50 ${
                  overHero
                    ? 'bg-white/5 border-white/10 text-[#f7f5f0] placeholder:text-[#6b6b6b]'
                    : 'bg-[#efede8]/80 dark:bg-[#141414] border-transparent text-[#0a0a0a] dark:text-[#f7f5f0] placeholder:text-[#6b6b6b]'
                }`}
              />
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-full border transition-all duration-300 ${iconClass}`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <Link
                to="/wishlist"
                className={`hidden sm:flex p-2.5 rounded-full border transition-all duration-300 relative ${iconClass}`}
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#C5A059] rounded-full border-2 border-white dark:border-black" />
                )}
              </Link>

              {user ? (
                <Link
                  to="/profile"
                  className={`p-2.5 rounded-full border transition-all duration-300 ${iconClass}`}
                  aria-label="Profile"
                >
                  <User className="w-5 h-5" />
                </Link>
              ) : (
                <Link
                  to="/auth"
                  className={`hidden sm:flex px-7 py-2.5 rounded-full font-bold text-[11px] uppercase tracking-[0.2em] transition-all duration-300 ${
                    overHero
                      ? 'bg-white text-black hover:bg-[#C5A059] hover:text-white'
                      : 'bg-[#1A1A1A] text-white hover:bg-[#C5A059]'
                  }`}
                >
                  Sign In
                </Link>
              )}

              <Link
                to="/cart"
                className={`p-2.5 rounded-full border transition-all duration-300 relative ${iconClass}`}
                aria-label="Shopping cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 flex items-center justify-center bg-[#C5A059] text-white text-[10px] font-bold rounded-full border-2 border-white dark:border-black">
                    {cartCount}
                  </span>
                )}
              </Link>
          </div>
        </motion.nav>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}
