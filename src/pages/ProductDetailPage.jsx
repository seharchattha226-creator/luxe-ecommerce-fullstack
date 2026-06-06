import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Heart, Truck, Shield, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../store/useStore'
import { useProduct } from '../hooks/useProduct'
import { useProducts } from '../hooks/useProducts'
import { ProductGridSkeleton } from '../components/ui/Skeleton'
import ImageGallery from '../components/product/ImageGallery'
import ProductGrid from '../components/product/ProductGrid'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { formatPrice, getDiscountPercent, getImageUrl } from '../utils/formatters'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const { product, loading, error } = useProduct(slug)
  const { products: allProducts } = useProducts(
    product ? { category: product.category } : {}
  )

  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  const addToCart = useStore((s) => s.addToCart)
  const toggleWishlist = useStore((s) => s.toggleWishlist)
  const isInWishlist = useStore((s) => s.isInWishlist)
  const addRecentlyViewed = useStore((s) => s.addRecentlyViewed)
  const recentlyViewed = useStore((s) => s.recentlyViewed)

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0])
      setSelectedSize(product.sizes[0])
      addRecentlyViewed(product.id)
    }
  }, [product, addRecentlyViewed])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <ProductGridSkeleton count={1} />
      </div>
    )
  }

  if (!product || error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-4">Product not found</h1>
        <Link to="/products" className="underline underline-offset-4">
          Back to shop
        </Link>
      </div>
    )
  }

  const currentPrice = product.discountPrice || product.price
  const originalPrice = product.discountPrice ? product.price : null
  const discount = getDiscountPercent(currentPrice, originalPrice)
  const isOutOfStock = product.stock === 0 || product.status === 'out-of-stock'

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4)
  const recentlyViewedProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4)

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('Product is out of stock')
      return
    }
    addToCart(product, { quantity, color: selectedColor, size: selectedSize })
    toast.success(`Added ${quantity} item(s) to cart`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
        <ImageGallery images={product.images.map(getImageUrl)} alt={product.name} />

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:py-8"
        >
          <div className="flex gap-2 mb-4">
            {product.isNew && <Badge variant="new">New</Badge>}
            {discount > 0 && <Badge variant="sale">-{discount}%</Badge>}
            {isOutOfStock && <Badge variant="outline" className="bg-red-500 text-white border-none">Out of Stock</Badge>}
          </div>

          <p className="text-sm text-neutral-500 uppercase tracking-wider mb-2">
            {product.category}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-4">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span className="font-medium">{product.rating}</span>
              <span className="text-neutral-400 text-sm ml-1">
                ({product.reviews} reviews)
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-4 mb-8">
            <span className="text-3xl font-semibold">
              {formatPrice(currentPrice)}
            </span>
            {originalPrice && (
              <span className="text-xl text-neutral-400 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>

          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed mb-8">
            {product.description}
          </p>

          {/* Color */}
          <div className="mb-6">
            <p className="text-sm font-medium mb-3">Color: {selectedColor}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 py-2 rounded-full text-sm border transition-all ${
                    selectedColor === color
                      ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white hover:border-neutral-400'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="mb-6">
            <p className="text-sm font-medium mb-3">Size: {selectedSize}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[48px] px-4 py-2 rounded-xl text-sm border transition-all ${
                    selectedSize === size
                      ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white hover:border-neutral-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mb-8">
            <p className="text-sm font-medium mb-3">Quantity</p>
            <div className="inline-flex items-center border border-neutral-200 dark:border-neutral-700 rounded-full">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-l-full transition-colors"
              >
                −
              </button>
              <span className="w-12 text-center font-medium text-neutral-900 dark:text-white">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-r-full transition-colors"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex gap-3 mb-10">
            <Button
              onClick={handleAddToCart}
              size="lg"
              className="flex-1"
              disabled={isOutOfStock}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                toggleWishlist(product.id)
                toast.success(
                  isInWishlist(product.id) ? 'Removed from wishlist' : 'Added to wishlist'
                )
              }}
            >
              <Heart
                className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`}
              />
            </Button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-neutral-200 dark:border-neutral-800">
            {[
              { icon: Truck, text: 'Free shipping over $150' },
              { icon: Shield, text: '2-year warranty' },
              { icon: RotateCcw, text: '30-day returns' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="text-center">
                <Icon className="w-5 h-5 mx-auto mb-2 text-neutral-400" />
                <p className="text-xs text-neutral-500">{text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-2xl font-semibold mb-8">You May Also Like</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Recently viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-2xl font-semibold mb-8">Recently Viewed</h2>
          <ProductGrid products={recentlyViewedProducts} />
        </section>
      )}
    </div>
  )
}
