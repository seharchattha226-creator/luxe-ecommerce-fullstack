import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: String,
  image: String,
  price: Number,
  quantity: Number,
  color: String,
  size: String,
})

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: { type: String, unique: true },
    orderItems: [orderItemSchema],
    shippingAddress: {
      email: String,
      firstName: String,
      lastName: String,
      address: String,
      city: String,
      zip: String,
    },
    paymentResult: {
      id: String,
      status: String,
      last4: String,
    },
    itemsPrice: { type: Number, required: true, default: 0 },
    taxPrice: { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    isPaid: { type: Boolean, default: true },
    paidAt: { type: Date, default: Date.now },
    deliveredAt: Date,
  },
  { timestamps: true }
)

// Generate order number before save
orderSchema.pre('save', function (next) {
  if (!this.orderNumber) {
    this.orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`
  }
  next()
})

const Order = mongoose.model('Order', orderSchema)
export default Order
