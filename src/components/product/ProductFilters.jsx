import categories from '../../data/categories.json'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
]

export default function ProductFilters({
  filters,
  setFilters,
  maxPrice,
}) {
  return (
    <div className="space-y-12">
      {/* Category */}
      <div>
        <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-gray-400 mb-6">
          Collections
        </h4>
        <div className="space-y-3">
          <button
            onClick={() => setFilters({ ...filters, category: 'all' })}
            className={`block text-[13px] font-medium transition-colors ${
              filters.category === 'all' ? 'text-black dark:text-white' : 'text-gray-500 hover:text-black dark:hover:text-white'
            }`}
          >
            All Objects
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilters({ ...filters, category: cat.id })}
              className={`block text-[13px] font-medium transition-colors ${
                filters.category === cat.id ? 'text-black dark:text-white' : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-gray-400 mb-6">
          Price Range
        </h4>
        <div className="space-y-4">
          <input
            type="range"
            min={0}
            max={maxPrice}
            value={filters.maxPrice === Infinity ? maxPrice : filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
            className="w-full h-1 bg-gray-100 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
          />
          <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            <span>$0</span>
            <span>${filters.maxPrice === Infinity ? maxPrice : filters.maxPrice}</span>
          </div>
        </div>
      </div>

      {/* Sort */}
      <div>
        <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-gray-400 mb-6">
          Sort By
        </h4>
        <div className="space-y-3">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilters({ ...filters, sort: option.value })}
              className={`block text-[13px] font-medium transition-colors ${
                filters.sort === option.value ? 'text-black dark:text-white' : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
