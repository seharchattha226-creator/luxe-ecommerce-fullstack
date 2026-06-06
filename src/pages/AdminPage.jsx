import { useState, useEffect, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PlusCircle, 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Star
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../store/useStore'
import { adminApi } from '../services/api'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { formatPrice, getImageUrl } from '../utils/formatters'

export default function AdminPage() {
  const navigate = useNavigate()
  const user = useStore((s) => s.user)
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [filterType, setFilterType] = useState('all') // 'all', 'low-stock', 'out-of-stock'

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: 'apparel',
    brand: '',
    stock: '',
    sku: '',
    status: 'active',
    featured: false,
    isNew: false,
    images: [''],
    sizes: [],
    colors: [],
    tags: []
  })

  const loadAllData = async () => {
    setLoading(true)
    try {
      const [dashboard, ordersData, productsData] = await Promise.all([
        adminApi.dashboard(),
        adminApi.orders(),
        adminApi.products()
      ])
      setStats(dashboard.stats)
      setOrders(ordersData.orders || [])
      setProducts(productsData.products || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate(user ? '/profile' : '/auth', { replace: true })
      return
    }
    // Only load if we don't have stats yet, to prevent loop if user reference changes
    if (!stats) {
      loadAllData()
    }
  }, [user, stats]) // stats added to dependencies to prevent double-load if it's already there

  const filteredProducts = useMemo(() => {
    let list = products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (filterType === 'low-stock') {
      list = list.filter(p => p.stock > 0 && p.stock <= 10)
    } else if (filterType === 'out-of-stock') {
      list = list.filter(p => p.stock === 0 || p.status === 'out-of-stock')
    }

    return list
  }, [products, searchQuery, filterType])

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    
    const payload = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      discountPrice: (formData.discountPrice === '' || formData.discountPrice === null) ? null : Number(formData.discountPrice),
      stock: Number(formData.stock),
      category: formData.category,
      brand: formData.brand,
      sku: formData.sku,
      status: formData.status,
      featured: Boolean(formData.featured),
      isNewArrival: Boolean(formData.isNew),
      images: formData.images.filter(img => img && img.trim() !== ''),
      sizes: Array.isArray(formData.sizes) ? formData.sizes : formData.sizes?.split(',').map(s => s.trim()).filter(Boolean) || [],
      colors: Array.isArray(formData.colors) ? formData.colors : formData.colors?.split(',').map(c => c.trim()).filter(Boolean) || [],
      tags: Array.isArray(formData.tags) ? formData.tags : formData.tags?.split(',').map(t => t.trim()).filter(Boolean) || []
    }

    toast.promise(
      (async () => {
        if (editingProduct) {
          await adminApi.updateProduct(editingProduct.id, payload)
        } else {
          await adminApi.createProduct(payload)
        }
        await loadAllData() // Reload everything from DB
        setIsModalOpen(false)
      })(),
      {
        loading: 'Saving changes to database...',
        success: 'Data saved successfully!',
        error: (err) => `Error: ${err.message}`
      }
    )
  }

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return
    toast.promise(
      (async () => {
        await adminApi.deleteProduct(id)
        await loadAllData()
      })(),
      {
        loading: 'Deleting...',
        success: 'Product removed',
        error: 'Failed to delete'
      }
    )
  }

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    toast.promise(
      (async () => {
        await adminApi.updateOrderStatus(orderId, newStatus)
        await loadAllData()
      })(),
      {
        loading: 'Updating order status...',
        success: 'Order status updated',
        error: 'Failed to update status'
      }
    )
  }

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        ...product,
        images: product.images?.length ? product.images : [''],
        price: product.price.toString(),
        discountPrice: product.discountPrice ? product.discountPrice.toString() : '',
        stock: product.stock.toString(),
        sizes: product.sizes?.join(', ') || '',
        colors: product.colors?.join(', ') || '',
        tags: product.tags?.join(', ') || '',
        isNew: product.isNewArrival || false
      })
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        description: '',
        price: '',
        discountPrice: '',
        category: 'apparel',
        brand: '',
        stock: '',
        sku: '',
        status: 'active',
        featured: false,
        isNew: true,
        images: [''],
        sizes: '',
        colors: '',
        tags: ''
      })
    }
    setIsModalOpen(true)
  }

  if (loading && !stats) return <div className="min-h-screen flex items-center justify-center">Loading Dashboard...</div>

  return (
    <div className="min-h-screen bg-[#F9F9F7] dark:bg-[#050505] pt-24 pb-20">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="font-display text-4xl font-black tracking-tight text-neutral-900 dark:text-white mb-2">
              Console <span className="text-[#C5A059]">.</span>
            </h1>
            <p className="text-neutral-500 font-medium">Manage your boutique operations and inventory.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => handleOpenModal()} className="!rounded-full px-8 py-4 bg-black dark:bg-white text-white dark:text-black hover:scale-105 transition-transform flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              Add New Product
            </Button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <StatCard 
            label="Revenue" 
            value={formatPrice(stats?.revenue || 0)} 
            icon={TrendingUp} 
            active={filterType === 'all'}
            onClick={() => { setFilterType('all'); setActiveTab('overview'); }}
          />
          <StatCard 
            label="Orders" 
            value={stats?.totalOrders || 0} 
            icon={ShoppingBag} 
            onClick={() => setActiveTab('orders')}
          />
          <StatCard 
            label="Inventory" 
            value={stats?.totalProducts || 0} 
            icon={Package} 
            active={filterType === 'all' && activeTab === 'products'}
            onClick={() => { setActiveTab('products'); setFilterType('all'); }}
          />
          <StatCard 
            label="Low Stock" 
            value={stats?.lowStock || 0} 
            icon={AlertTriangle} 
            color="text-amber-500" 
            active={filterType === 'low-stock'}
            onClick={() => { setActiveTab('products'); setFilterType('low-stock'); }}
          />
          <StatCard 
            label="Out of Stock" 
            value={stats?.outOfStock || 0} 
            icon={Box} 
            color="text-red-500" 
            active={filterType === 'out-of-stock'}
            onClick={() => { setActiveTab('products'); setFilterType('out-of-stock'); }}
          />
        </div>

        {/* Main Content Area */}
        <div className="bg-white dark:bg-[#0A0A0A] rounded-[32px] border border-neutral-100 dark:border-neutral-900 overflow-hidden shadow-sm">
          {/* Tabs Navigation */}
          <div className="flex items-center gap-8 px-8 border-b border-neutral-100 dark:border-neutral-900">
            {['overview', 'products', 'orders'].map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setFilterType('all'); }}
                className={`py-6 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${
                  activeTab === tab ? 'text-black dark:text-white' : 'text-neutral-400 hover:text-neutral-600'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#C5A059] rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          <div className="p-8">
            {activeTab === 'overview' && (
              <div className="grid lg:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#C5A059]" /> Recent Orders
                  </h3>
                  <div className="space-y-4">
                    {orders.slice(0, 5).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800/50">
                        <div>
                          <p className="font-bold text-sm">#{order.id.slice(-6).toUpperCase()}</p>
                          <p className="text-[11px] text-neutral-500 font-medium uppercase">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-sm">{formatPrice(order.totalPrice)}</p>
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#C5A059]">{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" /> Stock Alerts
                  </h3>
                  <div className="space-y-4">
                    {products.filter(p => p.stock <= 10).slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border-l-4 border-amber-500">
                        <div className="flex items-center gap-4">
                          <img src={getImageUrl(p.images[0])} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <p className="text-sm font-bold">{p.name}</p>
                            <p className="text-[11px] text-neutral-500 font-medium">SKU: {p.sku || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-black text-sm ${p.stock === 0 ? 'text-red-500' : 'text-amber-500'}`}>
                            {p.stock === 0 ? 'OUT' : `${p.stock} left`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input 
                      type="text" 
                      placeholder="Search by name or SKU..."
                      className="w-full pl-12 pr-6 py-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                  {filterType !== 'all' && (
                    <button 
                      onClick={() => setFilterType('all')}
                      className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:underline"
                    >
                      Clear Filter: {filterType}
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-neutral-100 dark:border-neutral-900">
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Product</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Price</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Inventory</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Status</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50 dark:divide-neutral-900/50">
                      {filteredProducts.map(product => (
                        <tr key={product.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20 transition-colors">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <img src={getImageUrl(product.images[0])} alt="" className="w-12 h-12 rounded-xl object-cover bg-neutral-100" />
                              <div>
                                <p className="text-sm font-bold text-neutral-900 dark:text-white">{product.name}</p>
                                <p className="text-[11px] text-neutral-500 font-bold uppercase tracking-wider">{product.category}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <p className="text-sm font-bold">{formatPrice(product.price)}</p>
                            {product.discountPrice && <p className="text-[10px] text-red-500 font-black">SALE: {formatPrice(product.discountPrice)}</p>}
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${product.stock <= 10 ? 'bg-amber-500' : 'bg-green-500'}`} />
                              <span className="text-sm font-bold">{product.stock} units</span>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                              product.status === 'active' ? 'bg-green-100 text-green-600' : 
                              product.status === 'out-of-stock' ? 'bg-red-100 text-red-600' :
                              'bg-neutral-100 text-neutral-500'
                            }`}>
                              {product.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => handleOpenModal(product)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-black dark:hover:text-white transition-all">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteProduct(product.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-neutral-400 hover:text-red-500 transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-neutral-100 dark:border-neutral-900">
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Order ID</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Customer</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Date</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Total</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50 dark:divide-neutral-900/50">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20 transition-colors">
                        <td className="px-6 py-5">
                          <p className="text-sm font-bold text-neutral-900 dark:text-white">#{order.orderNumber || order.id.slice(-6).toUpperCase()}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-sm font-bold text-neutral-900 dark:text-white">{order.customer || 'Guest'}</p>
                          <p className="text-[11px] text-neutral-500 font-medium">{order.email}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-sm font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-sm font-black">{formatPrice(order.totalPrice)}</p>
                        </td>
                        <td className="px-6 py-5">
                          <select 
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all cursor-pointer focus:outline-none ${
                              order.status === 'delivered' ? 'bg-green-50 text-green-600 border-green-200' :
                              order.status === 'cancelled' ? 'bg-red-50 text-red-600 border-red-200' :
                              order.status === 'shipped' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                              'bg-amber-50 text-amber-600 border-amber-200'
                            }`}
                          >
                            {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                              <option key={s} value={s}>{s.toUpperCase()}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <Link 
                            to={`/profile`} // In a real app, this would be /admin/orders/:id
                            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-black dark:hover:text-white transition-all inline-block"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan="6" className="px-6 py-20 text-center">
                          <ShoppingBag className="w-12 h-12 text-neutral-200 mx-auto mb-4" />
                          <p className="text-neutral-500 font-medium">No orders found in the database.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setIsModalOpen(false)} 
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-4xl bg-white dark:bg-[#0A0A0A] rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-8 py-6 border-b border-neutral-100 dark:border-neutral-900 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-900/50">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">{editingProduct ? 'Edit Product' : 'New Creation'}</h2>
                <p className="text-[11px] text-neutral-500 font-bold uppercase tracking-widest mt-1">Database ID: {editingProduct?.id || 'New'}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                  <Input label="Product Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <div className="w-full">
                    <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-3">Description</label>
                    <textarea 
                      className="w-full px-6 py-4 rounded-[24px] border border-gray-100 dark:border-gray-900 bg-gray-50 dark:bg-gray-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 min-h-[120px]"
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <Input label="Regular Price" type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                    <Input label="Sale Price" type="number" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="w-full">
                      <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-3">Category</label>
                      <select 
                        className="w-full px-6 py-4 rounded-full border border-gray-100 dark:border-gray-900 bg-gray-50 dark:bg-gray-900 text-sm font-medium focus:outline-none"
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                      >
                        {['footwear', 'apparel', 'electronics', 'home', 'accessories', 'beauty', 'luxury'].map(cat => (
                          <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <Input label="Stock Units" type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <Input label="Brand" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
                    <Input label="SKU" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
                  </div>

                  <div className="w-full">
                    <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-3">Status Control</label>
                    <div className="flex flex-wrap gap-3">
                      {['active', 'draft', 'out-of-stock', 'archived'].map(s => (
                        <button
                          key={s} type="button"
                          onClick={() => setFormData({...formData, status: s})}
                          className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                            formData.status === s 
                              ? 'bg-black text-white dark:bg-white dark:text-black border-transparent shadow-lg' 
                              : 'border-neutral-200 dark:border-neutral-800 text-neutral-400 hover:border-neutral-400'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" className="w-5 h-5 rounded border-neutral-300 text-[#C5A059] focus:ring-[#C5A059]"
                        checked={formData.featured}
                        onChange={e => setFormData({...formData, featured: e.target.checked})}
                      />
                      <span className="text-[11px] font-black uppercase tracking-widest text-neutral-600 group-hover:text-black transition-colors">Featured Item</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" className="w-5 h-5 rounded border-neutral-300 text-[#C5A059] focus:ring-[#C5A059]"
                        checked={formData.isNew}
                        onChange={e => setFormData({...formData, isNew: e.target.checked})}
                      />
                      <span className="text-[11px] font-black uppercase tracking-widest text-neutral-600 group-hover:text-black transition-colors">New Arrival</span>
                    </label>
                  </div>

                  <div className="w-full">
                    <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-gray-500 mb-3">Product Images</label>
                    <div className="space-y-3">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="flex gap-2">
                          <div className="relative flex-1">
                            <input 
                              type="text" placeholder="URL path..."
                              className="w-full px-6 py-3 rounded-xl border border-gray-100 dark:border-gray-900 bg-gray-50 dark:bg-gray-900 text-sm font-medium"
                              value={img}
                              onChange={e => {
                                const newImages = [...formData.images]
                                newImages[idx] = e.target.value
                                setFormData({...formData, images: newImages})
                              }}
                            />
                            {img && <img src={getImageUrl(img)} alt="" className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded object-cover border border-neutral-200" />}
                          </div>
                          {formData.images.length > 1 && (
                            <button type="button" onClick={() => setFormData({...formData, images: formData.images.filter((_, i) => i !== idx)})} className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors">
                              <X className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button type="button" onClick={() => setFormData({...formData, images: [...formData.images, '']})} className="text-[10px] font-black uppercase tracking-widest text-[#C5A059] hover:underline">+ Add Image Field</button>
                    </div>
                  </div>

                  <Input label="Sizes (e.g. S, M, L)" value={formData.sizes} onChange={e => setFormData({...formData, sizes: e.target.value})} />
                  <Input label="Colors (e.g. Black, White)" value={formData.colors} onChange={e => setFormData({...formData, colors: e.target.value})} />
                </div>
              </div>

              <div className="mt-12 flex gap-4">
                <Button type="submit" className="flex-1 py-5 !rounded-full text-[11px] font-black uppercase tracking-[0.2em] bg-black dark:bg-white text-white dark:text-black shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                  Confirm & Save to Database
                </Button>
                <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" className="flex-1 py-5 !rounded-full text-[11px] font-black uppercase tracking-[0.2em]">
                  Cancel
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color = "text-[#C5A059]", active = false, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`p-6 rounded-[32px] bg-white dark:bg-[#0A0A0A] border transition-all text-left w-full group ${
        active 
          ? 'border-[#C5A059] shadow-lg shadow-[#C5A059]/5' 
          : 'border-neutral-100 dark:border-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700'
      }`}
    >
      <div className={`p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 w-fit mb-4 group-hover:scale-110 transition-transform ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">{label}</p>
      <p className="text-2xl font-black text-neutral-900 dark:text-white">{value}</p>
    </button>
  )
}
