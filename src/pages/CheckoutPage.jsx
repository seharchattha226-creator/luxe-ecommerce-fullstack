import { useState } from 'react'

import { useNavigate, Link } from 'react-router-dom'

import { motion } from 'framer-motion'

import toast from 'react-hot-toast'

import { useStore } from '../store/useStore'

import { ordersApi } from '../services/api'

import Input from '../components/ui/Input'

import Button from '../components/ui/Button'

import { formatPrice } from '../utils/formatters'



export default function CheckoutPage() {

  const navigate = useNavigate()

  const cart = useStore((s) => s.cart)

  const cartTotal = useStore((s) => s.cartTotal())

  const clearCart = useStore((s) => s.clearCart)

  const user = useStore((s) => s.user)

  const token = useStore((s) => s.token)



  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({

    email: user?.email || '',

    firstName: '',

    lastName: '',

    address: '',

    city: '',

    zip: '',

    card: '',

  })



  const shipping = cartTotal >= 150 ? 0 : 12

  const tax = cartTotal * 0.08

  const total = cartTotal + shipping + tax



  if (!cart.length) {

    return (

      <div className="max-w-7xl mx-auto px-4 py-32 text-center">

        <h1 className="font-display text-3xl font-semibold mb-4">Nothing to checkout</h1>

        <Link to="/products" className="underline underline-offset-4">

          Continue shopping

        </Link>

      </div>

    )

  }



  if (!token) {

    return (

      <div className="max-w-7xl mx-auto px-4 py-32 text-center">

        <h1 className="font-display text-3xl font-semibold mb-4">Sign in to checkout</h1>

        <p className="text-neutral-500 mb-8">Orders are saved to your account when you&apos;re signed in.</p>

        <Link to="/auth">

          <Button size="lg">Sign In</Button>

        </Link>

      </div>

    )

  }



  const handleChange = (e) => {

    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  }



  const handleSubmit = async (e) => {

    e.preventDefault()

    setSubmitting(true)

    try {

      await ordersApi.create({

        shippingAddress: {

          email: form.email,

          firstName: form.firstName,

          lastName: form.lastName,

          address: form.address,

          city: form.city,

          zip: form.zip,

        },

        cardLast4: form.card.slice(-4) || '4242',

        orderItems: cart.map((item) => ({

          product: item.productId,

          name: item.name,

          image: item.image,

          price: item.price,

          quantity: item.quantity,

          color: item.color,

          size: item.size,

        })),

      })

      toast.success('Order placed successfully!')

      await clearCart()

      navigate('/profile')

    } catch (err) {

      toast.error(err.message)

    } finally {

      setSubmitting(false)

    }

  }



  return (

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <motion.h1

        initial={{ opacity: 0, y: 20 }}

        animate={{ opacity: 1, y: 0 }}

        className="font-display text-4xl font-semibold mb-10"

      >

        Checkout

      </motion.h1>



      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-12">

        <div className="lg:col-span-2 space-y-8">

          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">

            <h2 className="font-semibold mb-6">Contact Information</h2>

            <div className="grid sm:grid-cols-2 gap-4">

              <Input

                label="Email"

                name="email"

                type="email"

                required

                value={form.email}

                onChange={handleChange}

                className="sm:col-span-2"

              />

              <Input

                label="First Name"

                name="firstName"

                required

                value={form.firstName}

                onChange={handleChange}

              />

              <Input

                label="Last Name"

                name="lastName"

                required

                value={form.lastName}

                onChange={handleChange}

              />

            </div>

          </section>



          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">

            <h2 className="font-semibold mb-6">Shipping Address</h2>

            <div className="space-y-4">

              <Input

                label="Address"

                name="address"

                required

                value={form.address}

                onChange={handleChange}

              />

              <div className="grid sm:grid-cols-2 gap-4">

                <Input

                  label="City"

                  name="city"

                  required

                  value={form.city}

                  onChange={handleChange}

                />

                <Input

                  label="ZIP Code"

                  name="zip"

                  required

                  value={form.zip}

                  onChange={handleChange}

                />

              </div>

            </div>

          </section>



          <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">

            <h2 className="font-semibold mb-6">Payment</h2>

            <Input

              label="Card Number"

              name="card"

              placeholder="4242 4242 4242 4242"

              required

              value={form.card}

              onChange={handleChange}

            />

            <p className="text-xs text-neutral-500 mt-3">Demo checkout — no real payment processed.</p>

          </section>

        </div>



        <div className="lg:col-span-1">

          <div className="sticky top-28 p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800">

            <h2 className="font-semibold mb-6">Order Summary</h2>

            <ul className="space-y-3 mb-6 max-h-48 overflow-y-auto">

              {cart.map((item) => (

                <li key={item.cartKey} className="flex justify-between text-sm">

                  <span className="text-neutral-500 truncate pr-4">

                    {item.name} × {item.quantity}

                  </span>

                  <span>{formatPrice(item.price * item.quantity)}</span>

                </li>

              ))}

            </ul>

            <div className="space-y-2 text-sm border-t border-neutral-200 dark:border-neutral-700 pt-4">

              <div className="flex justify-between">

                <span className="text-neutral-500">Subtotal</span>

                <span>{formatPrice(cartTotal)}</span>

              </div>

              <div className="flex justify-between">

                <span className="text-neutral-500">Shipping</span>

                <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>

              </div>

              <div className="flex justify-between">

                <span className="text-neutral-500">Tax</span>

                <span>{formatPrice(tax)}</span>

              </div>

              <div className="flex justify-between font-semibold text-base pt-2">

                <span>Total</span>

                <span>{formatPrice(total)}</span>

              </div>

            </div>

            <Button type="submit" className="w-full mt-6" size="lg" disabled={submitting}>

              {submitting ? 'Placing order...' : 'Place Order'}

            </Button>

          </div>

        </div>

      </form>

    </div>

  )

}

