import { useState, useEffect } from 'react'
import { productsApi } from '../services/api'

/**
 * Fetch products from the API with optional filter params.
 */
export function useProducts(params = {}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await productsApi.getAll(params)
        if (!cancelled) setProducts(data.products || [])
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [paramsKey])

  return { products, loading, error }
}
