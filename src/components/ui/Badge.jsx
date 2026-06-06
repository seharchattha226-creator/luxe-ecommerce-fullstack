export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-black text-white dark:bg-white dark:text-black',
    sale: 'bg-white dark:bg-black text-black dark:text-white border border-black/10 dark:border-white/10 shadow-sm',
    new: 'bg-black dark:bg-white text-white dark:text-black',
    outline:
      'border border-gray-200 dark:border-gray-800 text-gray-500 bg-white/90 dark:bg-black/90 backdrop-blur-sm',
  }

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

