import Order from '../models/Order.js'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import { sendOrderConfirmationEmail } from '../services/emailService.js'

const formatOrder = (order) => ({
  id: order._id.toString(),
  orderNumber: order.orderNumber,
  orderItems: order.orderItems,
  shippingAddress: order.shippingAddress,
  itemsPrice: order.itemsPrice,
  taxPrice: order.taxPrice,
  shippingPrice: order.shippingPrice,
  totalPrice: order.totalPrice,
  status: order.status,
  createdAt: order.createdAt,
})

/** POST /api/orders */
export const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, orderItems: bodyItems } = req.body

    let orderItems = bodyItems

    // Use server cart if no items sent from client
    if (!orderItems?.length) {
      const cart = await Cart.findOne({ user: req.user._id })
      if (!cart?.items.length) {
        res.status(400)
        throw new Error('Cart is empty')
      }
      orderItems = cart.items.map((item) => ({
        product: item.product,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        color: item.color,
        size: item.size,
      }))
    }

    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
    const shippingPrice = itemsPrice >= 150 ? 0 : 12
    const taxPrice = Number((itemsPrice * 0.08).toFixed(2))
    const totalPrice = itemsPrice + shippingPrice + taxPrice

    // Decrease stock
    for (const item of orderItems) {
      const product = await Product.findById(item.product)
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity)
        if (product.stock === 0) {
          product.inStock = false
          product.status = 'out-of-stock'
        }
        await product.save()
      }
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentResult: {
        id: `demo_${Date.now()}`,
        status: 'completed',
        last4: req.body.cardLast4 || '4242',
      },
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      status: 'processing',
    })

    // Clear user cart after order
    const cart = await Cart.findOne({ user: req.user._id })
    if (cart) {
      cart.items = []
      await cart.save()
    }

    // Send order confirmation email asynchronously
    // We don't 'await' here to keep the response fast, 
    // but we log errors inside the service
    sendOrderConfirmationEmail({
      to: order.shippingAddress.email || req.user.email,
      name: order.shippingAddress.firstName || req.user.name,
      order,
    })

    res.status(201).json({ success: true, order: formatOrder(order) })
  } catch (error) {
    next(error)
  }
}

/** GET /api/orders — current user's orders */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json({
      success: true,
      count: orders.length,
      orders: orders.map(formatOrder),
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/orders/:id */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }
    if (
      order.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403)
      throw new Error('Not authorized to view this order')
    }
    res.json({ success: true, order: formatOrder(order) })
  } catch (error) {
    next(error)
  }
}
