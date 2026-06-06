import { Link } from 'react-router-dom'

import { motion } from 'framer-motion'

import { Heart } from 'lucide-react'

import { useStore } from '../store/useStore'

import { useProducts } from '../hooks/useProducts'

import ProductGrid from '../components/product/ProductGrid'

import Button from '../components/ui/Button'

import { ProductGridSkeleton } from '../components/ui/Skeleton'



export default function WishlistPage() {

  const wishlist = useStore((s) => s.wishlist)

  const { products, loading } = useProducts()

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id))



  if (!wishlist.length) {

    return (

      <div className="max-w-7xl mx-auto px-4 py-32 text-center">

        <Heart className="w-16 h-16 mx-auto text-neutral-300 mb-6" />

        <h1 className="font-display text-3xl font-semibold mb-4">Your wishlist is empty</h1>

        <p className="text-neutral-500 mb-8">Save items you love for later.</p>

        <Link to="/products">

          <Button size="lg">Explore Products</Button>

        </Link>

      </div>

    )

  }



  return (

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <motion.h1

        initial={{ opacity: 0, y: 20 }}

        animate={{ opacity: 1, y: 0 }}

        className="font-display text-4xl font-semibold mb-10"

      >

        Wishlist ({wishlistProducts.length})

      </motion.h1>

      {loading ? (

        <ProductGridSkeleton count={4} />

      ) : (

        <ProductGrid products={wishlistProducts} />

      )}

    </div>

  )

}

