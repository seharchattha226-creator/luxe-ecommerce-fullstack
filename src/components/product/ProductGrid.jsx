import { motion } from 'framer-motion'
import ProductCard from './ProductCard'

const ease = [0.16, 1, 0.3, 1]

const itemVariants = {
  hidden: { opacity: 0, y: 32 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: i * 0.06, ease },
  }),
}

export default function ProductGrid({ products, animated = false, className = '' }) {
  if (!products.length) {
    return (
      <div className="text-center py-20">
        <p className="text-lg text-neutral-500">No products found.</p>
        <p className="text-sm text-neutral-400 mt-2">Try adjusting your filters.</p>
      </div>
    )
  }

  return (
    <ul
      className={['product-grid', className].filter(Boolean).join(' ')}
      role="list"
    >
      {products.map((product, i) => {
        const content = <ProductCard product={product} />

        return (
          <li key={product.id} className="product-grid-item">
            {animated ? (
              <motion.div
                custom={i}
                variants={itemVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-40px' }}
                className="h-full w-full min-h-0"
              >
                {content}
              </motion.div>
            ) : (
              content
            )}
          </li>
        )
      })}
    </ul>
  )
}
