import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: null },
    category: {
      type: String,
      required: true,
      enum: ['footwear', 'apparel', 'electronics', 'home', 'accessories', 'beauty', 'luxury'],
    },
    brand: { type: String, trim: true },
    sku: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ['active', 'draft', 'out-of-stock', 'archived'],
      default: 'active',
    },
    tags: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0 },
    colors: [{ type: String }],
    sizes: [{ type: String }],
    images: [{ type: String }],
    inStock: { type: Boolean, default: true },
    stock: { type: Number, default: 100 },
    featured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
  },
  { timestamps: true }
)

productSchema.index({ name: 'text', description: 'text' })

productSchema.pre('save', function (next) {
  // Sync inStock based on stock
  if (this.stock <= 0) {
    this.stock = 0
    this.inStock = false
  } else {
    // If stock > 0, we respect manual out-of-stock status
    if (this.status === 'out-of-stock') {
      this.inStock = false
    } else {
      this.inStock = true
    }
  }
  next()
})

// Add validation to ensure discountPrice is less than price
productSchema.path('discountPrice').validate(function (value) {
  if (value && value >= this.price) {
    return false
  }
  return true
}, 'Discount price must be less than regular price')

const Product = mongoose.model('Product', productSchema)
export default Product
