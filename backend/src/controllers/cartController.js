import Cart from '../models/Cart.js'
import Product from '../models/Product.js'

/** Format cart items for API response */
const formatCart = (cart) => {
  if (!cart) return { items: [] }
  return {
    id: cart._id.toString(),
    items: cart.items.map((item) => ({
      cartKey: `${item.product}-${item.color || 'default'}-${item.size || 'default'}`,
      productId: item.product.toString(),
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
      _id: item._id.toString(),
    })),
  }
}

/** GET /api/cart */
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] })
    }
    res.json({ success: true, cart: formatCart(cart) })
  } catch (error) {
    next(error)
  }
}

/** POST /api/cart — add or increment item */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, color, size } = req.body

    const product = await Product.findById(productId)
    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    if (!product.inStock || product.stock < quantity) {
      res.status(400)
      throw new Error('Product is out of stock')
    }

    let cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] })
    }

    const existingIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        item.color === color &&
        item.size === size
    )

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity,
        color,
        size,
      })
    }

    await cart.save()
    res.status(201).json({ success: true, cart: formatCart(cart) })
  } catch (error) {
    next(error)
  }
}

/** PUT /api/cart/:itemId */
export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body
    const cart = await Cart.findOne({ user: req.user._id })

    if (!cart) {
      res.status(404)
      throw new Error('Cart not found')
    }

    const item = cart.items.id(req.params.itemId)
    if (!item) {
      res.status(404)
      throw new Error('Cart item not found')
    }

    if (quantity < 1) {
      item.deleteOne()
    } else {
      item.quantity = quantity
    }

    await cart.save()
    res.json({ success: true, cart: formatCart(cart) })
  } catch (error) {
    next(error)
  }
}

/** DELETE /api/cart/:itemId */
export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      res.status(404)
      throw new Error('Cart not found')
    }

    const item = cart.items.id(req.params.itemId)
    if (!item) {
      res.status(404)
      throw new Error('Cart item not found')
    }

    item.deleteOne()
    await cart.save()
    res.json({ success: true, cart: formatCart(cart) })
  } catch (error) {
    next(error)
  }
}

/** DELETE /api/cart */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
    if (cart) {
      cart.items = []
      await cart.save()
    }
    res.json({ success: true, message: 'Cart cleared' })
  } catch (error) {
    next(error)
  }
}
