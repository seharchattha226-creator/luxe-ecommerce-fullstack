/**
 * Normalize a Mongoose product document for API / frontend consumption.
 * Maps MongoDB _id to `id` for consistency with the React app.
 */
export const formatProduct = (product) => {
  if (!product) return null
  const doc = product.toObject ? product.toObject() : product
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    discountPrice: doc.discountPrice,
    category: doc.category,
    brand: doc.brand,
    sku: doc.sku,
    status: doc.status,
    tags: doc.tags,
    rating: doc.rating,
    reviews: doc.reviews,
    colors: doc.colors,
    sizes: doc.sizes,
    images: doc.images,
    inStock: doc.inStock,
    featured: doc.featured,
    isNew: doc.isNewArrival,
    stock: doc.stock,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}
