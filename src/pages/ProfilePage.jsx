import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, Heart, User, LogOut, Settings } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../store/useStore'
import { authApi, ordersApi } from '../services/api'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { formatPrice } from '../utils/formatters'

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = useStore((s) => s.user)
  const logout = useStore((s) => s.logout)
  const updateProfile = useStore((s) => s.updateProfile)
  const wishlist = useStore((s) => s.wishlist)
  const cart = useStore((s) => s.cart)

  const [activeTab, setActiveTab] = useState('profile')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  })

  useEffect(() => {
    if (!user) return
    const loadOrders = async () => {
      setOrdersLoading(true)
      try {
        const data = await ordersApi.getMine()
        setOrders(data.orders || [])
      } catch {
        setOrders([])
      } finally {
        setOrdersLoading(false)
      }
    }
    loadOrders()
  }, [user])

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-4">Please sign in</h1>
        <Link to="/auth">
          <Button size="lg">Sign In</Button>
        </Link>
      </div>
    )
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = await authApi.updateProfile(form)
      updateProfile(data.user)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-4xl font-semibold mb-10">My Account</h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 mb-6">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-14 h-14 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-neutral-500 truncate">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors"
                >
                  Admin Dashboard
                </Link>
              )}
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    activeTab === id
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">
            {activeTab === 'profile' && (
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <h2 className="font-semibold text-lg mb-6">Profile Information</h2>
                <form onSubmit={handleSave} className="space-y-5 max-w-md">
                  <Input
                    label="Full Name"
                    name="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <Button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>

                <div className="grid sm:grid-cols-3 gap-4 mt-10 pt-10 border-t border-neutral-200 dark:border-neutral-800">
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 text-center">
                    <p className="text-2xl font-semibold">{orders.length}</p>
                    <p className="text-sm text-neutral-500">Orders</p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 text-center">
                    <p className="text-2xl font-semibold">{wishlist.length}</p>
                    <p className="text-sm text-neutral-500">Wishlist</p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 text-center">
                    <p className="text-2xl font-semibold">{cart.length}</p>
                    <p className="text-sm text-neutral-500">Cart Items</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <h2 className="font-semibold text-lg mb-6">Order History</h2>
                {ordersLoading ? (
                  <p className="text-neutral-500 text-sm">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <p className="text-neutral-500 text-sm">No orders yet.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50"
                      >
                        <div>
                          <p className="font-medium">{order.orderNumber}</p>
                          <p className="text-sm text-neutral-500">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 capitalize">
                            {order.status}
                          </span>
                          <span className="font-semibold">{formatPrice(order.totalPrice)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 text-center">
                <Heart className="w-12 h-12 mx-auto text-neutral-300 mb-4" />
                <p className="mb-4">{wishlist.length} items in your wishlist</p>
                <Link to="/wishlist">
                  <Button variant="outline">View Wishlist</Button>
                </Link>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <h2 className="font-semibold text-lg mb-6">Settings</h2>
                <div className="space-y-4 max-w-md">
                  <label className="flex items-center justify-between p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50">
                    <span className="text-sm font-medium">Email notifications</span>
                    <input type="checkbox" defaultChecked className="accent-neutral-900 dark:accent-white" />
                  </label>
                  <label className="flex items-center justify-between p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/50">
                    <span className="text-sm font-medium">Marketing emails</span>
                    <input type="checkbox" className="accent-neutral-900 dark:accent-white" />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
