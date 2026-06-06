import { forwardRef } from 'react'

const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-3">
        {label}
      </label>
    )}
    <input
      ref={ref}
      className={`w-full px-6 py-4 rounded-full border border-gray-100 dark:border-gray-900 bg-gray-50 dark:bg-gray-900 text-black dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-black dark:focus:border-white transition-all text-sm font-medium ${error ? 'border-red-500' : ''} ${className}`}
      {...props}
    />
    {error && <p className="mt-2 text-[10px] uppercase tracking-widest font-bold text-red-500">{error}</p>}
  </div>
))


Input.displayName = 'Input'
export default Input
