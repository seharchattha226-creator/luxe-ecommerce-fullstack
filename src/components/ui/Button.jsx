import { forwardRef } from 'react'

const variants = {
  primary:
    'bg-black text-white hover:bg-gray-900 dark:bg-white dark:text-black dark:hover:bg-gray-100 shadow-lg shadow-black/5',
  secondary:
    'bg-gray-100 text-black hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700',
  outline:
    'border border-black/10 bg-transparent text-black hover:border-black dark:border-white/10 dark:text-white dark:hover:border-white',
  ghost:
    'bg-transparent text-black hover:bg-gray-100 dark:text-white dark:hover:bg-gray-900',
}

const sizes = {
  sm: 'px-5 py-2.5 text-[10px] uppercase tracking-widest font-bold',
  md: 'px-8 py-4 text-[11px] uppercase tracking-[0.2em] font-bold',
  lg: 'px-12 py-5 text-[12px] uppercase tracking-[0.25em] font-bold',
}



const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      className = '',
      disabled = false,
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
)

Button.displayName = 'Button'
export default Button
