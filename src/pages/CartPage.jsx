import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { useStore } from '../store/useStore'
import CartItem from '../components/cart/CartItem'
import Button from '../components/ui/Button'
import { formatPrice } from '../utils/formatters'

export default function CartPage() {
  const cart = useStore((s) => s.cart)
  const cartTotal = useStore((s) => s.cartTotal())
  const clearCart = useStore((s) => s.clearCart)

  const shipping = cartTotal >= 150 ? 0 : 12
  const tax = cartTotal * 0.08
  const total = cartTotal + shipping + tax

  if (!cart.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-600 mb-6" />
        <h1 className="font-display text-3xl font-semibold mb-4">Your cart is empty</h1>
        <p className="text-neutral-500 mb-8">Discover our curated collection of premium products.</p>
        <Link to="/products">
          <Button size="lg">Continue Shopping</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-10">
          <h1 className="font-display text-4xl font-semibold">Shopping Cart</h1>
          <button
            onClick={clearCart}
            className="text-sm text-neutral-500 hover:text-red-500 transition-colors"
          >
            Clear cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {cart.map((item) => (
              <CartItem key={item.cartKey} item={item} />
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-28 p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-semibold text-lg mb-6">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Tax (est.)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-200 dark:border-neutral-700 text-base font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
              {cartTotal < 150 && (
                <p className="text-xs text-neutral-500 mt-4">
                  Add {formatPrice(150 - cartTotal)} more for free shipping
                </p>
              )}
              <Link to="/checkout" className="block mt-6">
                <Button className="w-full" size="lg">
                  Proceed to Checkout
                </Button>
              </Link>
              <Link
                to="/products"
                className="block text-center text-sm text-neutral-500 mt-4 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
