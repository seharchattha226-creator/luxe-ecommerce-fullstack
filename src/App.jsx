import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Layout from './components/layout/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import LuxuryLoader from './components/ui/LuxuryLoader'
import ScrollToTop from './components/ui/ScrollToTop'
import { ProductGridSkeleton } from './components/ui/Skeleton'
import { useStore } from './store/useStore'

const HomePage = lazy(() => import('./pages/HomePage'))
const ProductsPage = lazy(() => import('./pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const WishlistPage = lazy(() => import('./pages/WishlistPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))

function PageLoader() {
  return (
    <div className="section-container py-24">
      <ProductGridSkeleton count={4} />
    </div>
  )
}

export default function App() {
  const initTheme = useStore((s) => s.initTheme)
  const isHydrated = useStore((s) => s.isHydrated)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    if (isHydrated) {
      initTheme()
    }
  }, [isHydrated, initTheme])

  useEffect(() => {
    const t = setTimeout(() => {
      setBooting(false)
    }, 1600)
    return () => clearTimeout(t)
  }, [])

  // Wait for hydration to avoid redirect loops, but still show the loader if we are booting
  if (!isHydrated) {
    return <LuxuryLoader />
  }

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        {booting && <LuxuryLoader key="loader" />}
      </AnimatePresence>

      <ScrollToTop />
      <Toaster
        position="bottom-right"
        toastOptions={{
          className:
            '!bg-[#0a0a0a] !text-[#f7f5f0] !border !border-[#2a2a2a] !rounded-2xl',
          duration: 3000,
          style: { padding: '14px 18px', fontSize: '13px' },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Suspense fallback={<PageLoader />}><HomePage /></Suspense>} />
          <Route path="products" element={<Suspense fallback={<PageLoader />}><ProductsPage /></Suspense>} />
          <Route path="products/:slug" element={<Suspense fallback={<PageLoader />}><ProductDetailPage /></Suspense>} />
          <Route path="cart" element={<Suspense fallback={<PageLoader />}><CartPage /></Suspense>} />
          <Route path="wishlist" element={<Suspense fallback={<PageLoader />}><WishlistPage /></Suspense>} />
          <Route path="checkout" element={<Suspense fallback={<PageLoader />}><CheckoutPage /></Suspense>} />
          <Route path="auth" element={<Suspense fallback={<PageLoader />}><AuthPage /></Suspense>} />
          <Route path="profile" element={<Suspense fallback={<PageLoader />}><ProfilePage /></Suspense>} />
          <Route path="admin" element={<Suspense fallback={<PageLoader />}><AdminPage /></Suspense>} />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}
