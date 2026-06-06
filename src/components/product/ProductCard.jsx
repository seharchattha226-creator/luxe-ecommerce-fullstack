import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Eye, Star, ArrowUpRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../store/useStore'
import { formatPrice, getDiscountPercent, getImageUrl } from '../../utils/formatters'
import Badge from '../ui/Badge'

export default function ProductCard({ product, variant = 'premium' }) {
  const addToCart = useStore((s) => s.addToCart)
  const toggleWishlist = useStore((s) => s.toggleWishlist)
  const isInWishlist = useStore((s) => s.isInWishlist)
  const setQuickViewProduct = useStore((s) => s.setQuickViewProduct)

  const inWishlist = isInWishlist(product.id)
  const currentPrice = product.discountPrice || product.price
  const originalPrice = product.discountPrice ? product.price : null
  const discount = getDiscountPercent(currentPrice, originalPrice)
  const isPremium = variant === 'premium'
  const isOutOfStock = product.stock === 0 || product.status === 'out-of-stock'

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) {
      toast.error('Product is out of stock')
      return
    }
    addToCart(product, {
      color: product.colors[0],
      size: product.sizes[0],
    })
    toast.success(`${product.name} added to bag`)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product.id)
    toast.success(inWishlist ? 'Removed from wishlist' : 'Saved to wishlist')
  }

  const handleQuickView = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setQuickViewProduct(product)
  }

  return (
    <article className="group relative flex flex-col h-full premium-card">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/5] overflow-hidden bg-[#F5F2ED] dark:bg-gray-950">
        <img
          src={getImageUrl(product.images[0])}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover product-img-zoom"
        />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
          {product.isNew && <Badge variant="new">New</Badge>}
          {discount > 0 && <Badge variant="sale">-{discount}%</Badge>}
          {(product.stock === 0 || product.status === 'out-of-stock') && (
            <Badge variant="outline" className="bg-red-500 text-white border-none">Out of Stock</Badge>
          )}
        </div>


        {/* Action Buttons Overlay */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
          <button
            onClick={handleWishlist}
            className={`p-3 rounded-full backdrop-blur-md border transition-all duration-300 ${
              inWishlist
                ? 'bg-black text-white border-black'
                : 'bg-white/20 text-white border-white/20 hover:bg-white/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleQuickView}
            className="p-3 rounded-full bg-white/20 text-white border border-white/20 backdrop-blur-md hover:bg-white/40 transition-all duration-300"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Add Button */}
        <div className="absolute inset-x-4 bottom-4 z-10 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full py-3.5 rounded-full text-[11px] font-bold uppercase tracking-widest shadow-xl border transition-all flex items-center justify-center gap-2 ${
              isOutOfStock 
                ? 'bg-neutral-200 text-neutral-400 border-transparent cursor-not-allowed' 
                : 'bg-white dark:bg-black text-black dark:text-white border-black/5 dark:border-white/5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
            }`}
          >
            {!isOutOfStock && <ShoppingBag className="w-3.5 h-3.5" />}
            {isOutOfStock ? 'Out of Stock' : 'Quick Add'}
          </button>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Link to={`/products/${product.slug}`} className="flex-1">
            <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-[#1A1A1A] dark:text-white line-clamp-1 group-hover:text-[#C5A059] transition-colors">
              {product.name}
            </h3>
          </Link>
          <span className="font-display text-[12px] font-bold text-[#1A1A1A] dark:text-white">
            {formatPrice(currentPrice)}
            {originalPrice && (
              <span className="ml-2 text-neutral-400 line-through font-medium">
                {formatPrice(originalPrice)}
              </span>
            )}
          </span>
        </div>
        
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#F5F2ED] dark:border-gray-900">
          <span className="text-[9px] text-[#666666] dark:text-gray-400 uppercase tracking-[0.15em] font-bold">
            {product.category}
          </span>
          <div className="flex items-center gap-1">
            <Star className="w-2.5 h-2.5 fill-[#C5A059] text-[#C5A059]" />
            <span className="text-[10px] font-bold text-[#1A1A1A] dark:text-white">{product.rating}</span>
          </div>
        </div>
      </div>
    </article>
  )
}

