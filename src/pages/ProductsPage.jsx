import { useState, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import { motion } from 'framer-motion'

import ProductGrid from '../components/product/ProductGrid'

import ProductFilters from '../components/product/ProductFilters'

import { ProductGridSkeleton } from '../components/ui/Skeleton'

import { useDebounce } from '../hooks/useDebounce'

import { useProducts } from '../hooks/useProducts'

import { filterProducts } from '../utils/filters'

import categories from '../data/categories.json'



export default function ProductsPage() {

  const [searchParams, setSearchParams] = useSearchParams()

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')



  const debouncedSearch = useDebounce(searchInput)



  const apiParams = useMemo(

    () => ({

      search: debouncedSearch || undefined,

      category: searchParams.get('category') || undefined,

      sort: searchParams.get('sort') || undefined,

    }),

    [debouncedSearch, searchParams]

  )



  const { products: apiProducts, loading, error } = useProducts(apiParams)



  const filters = useMemo(

    () => ({

      search: debouncedSearch,

      category: searchParams.get('category') || 'all',

      minPrice: 0,

      maxPrice: Number(searchParams.get('maxPrice')) || Infinity,

      sort: searchParams.get('sort') || 'featured',

    }),

    [debouncedSearch, searchParams]

  )



  const maxProductPrice = useMemo(

    () => (apiProducts.length ? Math.max(...apiProducts.map((p) => p.price)) : 1000),

    [apiProducts]

  )



  const filteredProducts = useMemo(

    () => filterProducts(apiProducts, { ...filters, maxPrice: filters.maxPrice === Infinity ? maxProductPrice : filters.maxPrice }),

    [apiProducts, filters, maxProductPrice]

  )



  const currentCategory = useMemo(() => {
    const catId = searchParams.get('category')
    return categories.find(c => c.id === catId)
  }, [searchParams])

  return (
    <div className="bg-white dark:bg-black min-h-screen pt-32 pb-24">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="mb-12 sm:mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-xl">
              <span className="text-[11px] uppercase tracking-[0.4em] font-bold text-gray-400 mb-4 block">
                Collections
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium text-black dark:text-white leading-tight">
                {currentCategory ? currentCategory.name : 'All Objects'}
              </h1>
              <p className="mt-6 text-gray-500 dark:text-gray-400 text-lg leading-relaxed">
                {currentCategory 
                  ? currentCategory.description 
                  : 'A curated selection of minimalist essentials for the modern lifestyle.'}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-[11px] uppercase tracking-widest font-bold text-gray-400">
                {filteredProducts.length} Results
              </span>
            </div>
          </div>
        </header>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-32">
              <ProductFilters
                filters={filters}
                setFilters={(newFilters) => {
                  const params = new URLSearchParams(searchParams)
                  if (newFilters.category !== 'all') params.set('category', newFilters.category)
                  else params.delete('category')
                  if (newFilters.sort !== 'featured') params.set('sort', newFilters.sort)
                  else params.delete('sort')
                  setSearchParams(params)
                }}
                maxPrice={maxProductPrice}
              />
            </div>
          </aside>

          <main className="lg:col-span-9">
            {loading ? (
              <ProductGridSkeleton count={6} />
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                <p className="text-gray-500 uppercase tracking-widest text-xs font-bold">No products found</p>
              </div>
            ) : (
              <ProductGrid products={filteredProducts} animated />
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

