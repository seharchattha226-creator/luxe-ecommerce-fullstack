import Product from '../models/Product.js'
import { formatProduct } from '../utils/formatProduct.js'

/** Build MongoDB query from URL search params */
const buildProductQuery = (query) => {
  const filter = {}

  // Always only show active or out-of-stock products for public API
  filter.status = { $in: ['active', 'out-of-stock'] }

  if (query.category && query.category !== 'all') {
    filter.category = query.category
  }

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ]
  }

  const minPrice = Number(query.minPrice)
  const maxPrice = Number(query.maxPrice)
  if (!Number.isNaN(minPrice) || !Number.isNaN(maxPrice)) {
    filter.price = {}
    if (!Number.isNaN(minPrice)) filter.price.$gte = minPrice
    if (!Number.isNaN(maxPrice)) filter.price.$lte = maxPrice
  }

  if (query.featured === 'true') filter.featured = true
  if (query.isNew === 'true') filter.isNew = true

  return filter
}

const getSortOption = (sort) => {
  switch (sort) {
    case 'price-asc':
      return { price: 1 }
    case 'price-desc':
      return { price: -1 }
    case 'rating':
      return { rating: -1 }
    case 'newest':
      return { createdAt: -1 }
    default:
      return { featured: -1, createdAt: -1 }
  }
}

/** GET /api/products */
export const getProducts = async (req, res, next) => {
  try {
    const filter = buildProductQuery(req.query)
    const sort = getSortOption(req.query.sort)
    const products = await Product.find(filter).sort(sort)
    res.json({
      success: true,
      count: products.length,
      products: products.map(formatProduct),
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/products/:slug */
export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json({ success: true, product: formatProduct(product) })
  } catch (error) {
    next(error)
  }
}

/** POST /api/products — admin */
export const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json({ success: true, product: formatProduct(product) })
  } catch (error) {
    if (error.code === 11000) {
      res.status(400)
      error.message = 'Product slug already exists'
    }
    next(error)
  }
}

/** PUT /api/products/:id — admin */
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }

    const allowedUpdates = [
      'name', 'description', 'price', 'discountPrice', 'category', 
      'brand', 'sku', 'status', 'tags', 'colors', 'sizes', 
      'images', 'stock', 'featured', 'isNew'
    ]

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field]
      }
    })

    // Middleware handles sync
    await product.save()
    res.json({ success: true, product: formatProduct(product) })
  } catch (error) {
    next(error)
  }
}

/** DELETE /api/products/:id — admin */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json({ success: true, message: 'Product removed' })
  } catch (error) {
    next(error)
  }
}
