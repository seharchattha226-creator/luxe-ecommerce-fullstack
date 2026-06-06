import User from '../models/User.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import { formatProduct } from '../utils/formatProduct.js'

/** GET /api/admin/dashboard — overview stats */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProducts, totalOrders, orders, lowStockProducts, outOfStockProducts] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.find().select('totalPrice status createdAt'),
      Product.countDocuments({ stock: { $gt: 0, $lte: 10 }, status: { $ne: 'archived' } }),
      Product.countDocuments({ $or: [{ stock: 0 }, { status: 'out-of-stock' }], status: { $ne: 'archived' } }),
    ])

    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPrice, 0)
    const pendingOrders = orders.filter((o) =>
      ['pending', 'processing'].includes(o.status)
    ).length

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        revenue: Number(revenue.toFixed(2)),
        pendingOrders,
        lowStock: lowStockProducts,
        outOfStock: outOfStockProducts,
      },
      recentOrders: recentOrders.map((o) => ({
        id: o._id.toString(),
        orderNumber: o.orderNumber,
        customer: o.user?.name || 'Unknown',
        email: o.user?.email,
        total: o.totalPrice,
        status: o.status,
        date: o.createdAt,
      })),
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/admin/users */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json({
      success: true,
      count: users.length,
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        joinedAt: u.createdAt,
      })),
    })
  } catch (error) {
    next(error)
  }
}

/** PATCH /api/admin/users/:id */
export const updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      res.status(404)
      throw new Error('User not found')
    }
    if (req.body.role) user.role = req.body.role
    await user.save()
    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/admin/orders */
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      count: orders.length,
      orders: orders.map((o) => ({
        id: o._id.toString(),
        orderNumber: o.orderNumber,
        customer: o.user?.name,
        email: o.user?.email,
        totalPrice: o.totalPrice,
        status: o.status,
        createdAt: o.createdAt,
        orderItems: o.orderItems,
      })),
    })
  } catch (error) {
    next(error)
  }
}

/** PATCH /api/admin/orders/:id */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }

    if (req.body.status) order.status = req.body.status
    if (req.body.status === 'delivered') order.deliveredAt = new Date()

    await order.save()
    res.json({
      success: true,
      order: {
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        status: order.status,
      },
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/admin/products — all products for management */
export const getAdminProducts = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 })
    res.json({
      success: true,
      products: products.map(formatProduct),
    })
  } catch (error) {
    next(error)
  }
}

/** POST /api/admin/products */
export const createProduct = async (req, res, next) => {
  try {
    const { name } = req.body
    const slug = name.toLowerCase().split(' ').join('-') + '-' + Date.now()
    const product = await Product.create({ ...req.body, slug })
    res.status(201).json({
      success: true,
      product: formatProduct(product),
    })
  } catch (error) {
    if (error.code === 11000) {
      res.status(400)
      error.message = 'Product SKU or Slug already exists'
    }
    next(error)
  }
}

/** PUT /api/admin/products/:id */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params
    const updateData = req.body

    // 1. Find product
    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    // 2. Map all fields explicitly to avoid any middleware bypass
    if (updateData.name) product.name = updateData.name
    if (updateData.description) product.description = updateData.description
    if (updateData.price !== undefined) product.price = Number(updateData.price)
    
    // Correctly handle null/empty discountPrice to avoid it becoming 0
    if (updateData.discountPrice !== undefined) {
      product.discountPrice = (updateData.discountPrice === '' || updateData.discountPrice === null) 
        ? null 
        : Number(updateData.discountPrice)
    }

    if (updateData.category) product.category = updateData.category
    if (updateData.brand) product.brand = updateData.brand
    if (updateData.stock !== undefined) product.stock = Number(updateData.stock)
    if (updateData.status) product.status = updateData.status
    if (updateData.featured !== undefined) product.featured = !!updateData.featured
    if (updateData.isNewArrival !== undefined) product.isNewArrival = !!updateData.isNewArrival
    if (updateData.images) product.images = updateData.images
    if (updateData.sizes) product.sizes = updateData.sizes
    if (updateData.colors) product.colors = updateData.colors
    if (updateData.tags) product.tags = updateData.tags

    // 3. Force Sync Logic (Bulletproof)
    if (product.stock <= 0) {
      product.stock = 0
      product.inStock = false
      if (product.status === 'active') product.status = 'out-of-stock'
    } else {
      // If stock > 0, we respect manual out-of-stock status
      if (product.status === 'out-of-stock') {
        product.inStock = false
      } else {
        product.inStock = product.status === 'active'
      }
    }

    // 4. Save and return
    const updated = await product.save()
    
    res.json({
      success: true,
      message: 'Product updated successfully in database',
      product: formatProduct(updated),
    })
  } catch (error) {
    console.error('BACKEND_UPDATE_ERROR:', error)
    res.status(500).json({ success: false, message: error.message })
  }
}

/** DELETE /api/admin/products/:id */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    res.json({
      success: true,
      message: 'Product deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}
