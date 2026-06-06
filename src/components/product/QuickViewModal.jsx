import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../store/useStore'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { formatPrice, getDiscountPercent, getImageUrl } from '../../utils/formatters'
import Badge from '../ui/Badge'

/** Quick view modal for product preview without leaving the page */
export default function QuickViewModal() {
  const product = useStore((s) => s.quickViewProduct)
  const setQuickViewProduct = useStore((s) => s.setQuickViewProduct)
  const addToCart = useStore((s) => s.addToCart)
  const toggleWishlist = useStore((s) => s.toggleWishlist)
  const isInWishlist = useStore((s) => s.isInWishlist)

  if (!product) return null

  const currentPrice = product.discountPrice || product.price
  const originalPrice = product.discountPrice ? product.price : null
  const discount = getDiscountPercent(currentPrice, originalPrice)
  const isOutOfStock = product.stock === 0 || product.status === 'out-of-stock'

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('Product is out of stock')
      return
    }
    addToCart(product, { color: product.colors[0], size: product.sizes[0] })
    toast.success('Added to cart')
    setQuickViewProduct(null)
  }

  return (
    <Modal isOpen={!!product} onClose={() => setQuickViewProduct(null)} size="lg">
      <div className="grid md:grid-cols-2 gap-0">
        <div className="aspect-square md:aspect-auto">
          <img
            src={getImageUrl(product.images[0])}
            alt={product.name}
            className="w-full h-full object-cover min-h-[300px]"
          />
        </div>
        <div className="p-6 md:p-8 flex flex-col justify-center">
          <div className="flex gap-2 mb-3">
            {product.isNew && <Badge variant="new">New</Badge>}
            {discount > 0 && <Badge variant="sale">-{discount}%</Badge>}
            {isOutOfStock && <Badge variant="outline" className="bg-red-500 text-white border-none">Out of Stock</Badge>}
          </div>
          <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1">
            {product.category}
          </p>
          <h2 className="font-display text-2xl font-semibold mb-2">{product.name}</h2>
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm">{product.rating}</span>
            <span className="text-sm text-neutral-400">({product.reviews} reviews)</span>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 line-clamp-3">
            {product.description}
          </p>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-semibold">{formatPrice(currentPrice)}</span>
            {originalPrice && (
              <span className="text-neutral-400 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Button onClick={handleAddToCart} className="flex-1" disabled={isOutOfStock}>
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                toggleWishlist(product.id)
                toast.success(isInWishlist(product.id) ? 'Removed' : 'Added to wishlist')
              }}
            >
              Wishlist
            </Button>
          </div>
          <Link
            to={`/products/${product.slug}`}
            onClick={() => setQuickViewProduct(null)}
            className="mt-4 text-sm text-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white underline underline-offset-4"
          >
            View full details
          </Link>
        </div>
      </div>
    </Modal>
  )
}
