import { useState, useEffect } from 'react'

/** Detect when user has scrolled past threshold for sticky header styling */
export function useStickyHeader(threshold = 20) {
  const [isSticky, setIsSticky] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsSticky(window.scrollY > threshold)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [threshold])

  return isSticky
}
