/** Filter and sort products based on search, category, price, and sort option */
export const filterProducts = (products, filters) => {
  const {
    search = '',
    category = 'all',
    minPrice = 0,
    maxPrice = Infinity,
    sort = 'featured',
  } = filters

  let result = [...products]

  // Search filter
  if (search.trim()) {
    const query = search.toLowerCase()
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    )
  }

  // Category filter
  if (category && category !== 'all') {
    result = result.filter((p) => p.category === category)
  }

  // Price range filter
  result = result.filter((p) => p.price >= minPrice && p.price <= maxPrice)

  // Sorting
  switch (sort) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'rating':
      result.sort((a, b) => b.rating - a.rating)
      break
    case 'newest':
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
      break
    case 'name':
      result.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'featured':
    default:
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
  }

  return result
}
