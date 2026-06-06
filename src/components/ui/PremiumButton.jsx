import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const variants = {
  primary: 'bg-black text-white dark:bg-white dark:text-black px-10 py-4.5 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] border border-black dark:border-white hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all duration-500 shadow-xl shadow-black/5',
  secondary:
    'inline-flex items-center justify-center gap-2.5 px-10 py-4.5 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] border border-gray-200 dark:border-gray-800 text-black dark:text-white transition-all duration-500 hover:border-black dark:hover:border-white',
  ghost: 'bg-transparent text-black dark:text-white px-10 py-4.5 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] hover:bg-gray-100 dark:hover:bg-gray-900 transition-all duration-500',
  gold:
    'inline-flex items-center justify-center gap-2.5 px-10 py-4.5 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] bg-[#d4af37] text-white transition-all duration-500 hover:bg-[#b59431] hover:shadow-2xl hover:shadow-[#d4af37]/20',
}


export default function PremiumButton({
  to,
  children,
  variant = 'primary',
  className = '',
  icon = true,
  ...props
}) {
  const classes = [variants[variant], className].filter(Boolean).join(' ')

  const content = (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-1" />
      )}
    </>
  )

  if (to) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-block">
        <Link to={to} className={`group ${classes}`} {...props}>
          {content}
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`group ${classes}`}
      {...props}
    >
      {content}
    </motion.button>
  )
}
