import { Minus, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatPrice, getImageUrl } from '../../utils/formatters'

export default function CartItem({ item }) {
  const updateQuantity = useStore((s) => s.updateQuantity)
  const removeFromCart = useStore((s) => s.removeFromCart)

  return (
    <div className="flex gap-4 py-6 border-b border-neutral-200 dark:border-neutral-800">
      <img
        src={getImageUrl(item.image)}
        alt={item.name}
        className="w-24 h-28 object-cover rounded-xl bg-neutral-100 dark:bg-neutral-800"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate">{item.name}</h3>
        <p className="text-sm text-neutral-500 mt-1">
          {[item.color, item.size].filter(Boolean).join(' · ')}
        </p>
        <p className="font-semibold mt-2">{formatPrice(item.price)}</p>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3 border border-neutral-200 dark:border-neutral-700 rounded-full px-1">
            <button
              onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
              className="p-2 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-6 text-center text-sm font-medium text-neutral-900 dark:text-white">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
              className="p-2 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => removeFromCart(item.cartKey)}
            className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
            aria-label="Remove item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="font-semibold hidden sm:block">
        {formatPrice(item.price * item.quantity)}
      </p>
    </div>
  )
}
