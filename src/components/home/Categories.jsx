import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import categories from '../../data/categories.json'
import SectionHeading from '../ui/SectionHeading'
import PremiumButton from '../ui/PremiumButton'
import CinematicSection from '../motion/CinematicSection'
import FloatingCard from '../motion/FloatingCard'
const ease = [0.16, 1, 0.3, 1]

export default function Categories() {
  return (
    <section className="bg-white dark:bg-black py-24 sm:py-32" aria-labelledby="categories-heading">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="02 — Discover"
          title="Shop by"
          titleAccent="Category"
          description="Immerse yourself in worlds of craft — apparel, objects, and the rituals of modern luxury living."
          className="mb-16 sm:mb-20 lg:mb-24"
          action={<PremiumButton to="/products" variant="secondary">Explore all</PremiumButton>}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoryCard({ category, index }) {
  const [imgSrc, setImgSrc] = useState(category.image)

  return (
    <Link
      to={`/products?category=${category.id}`}
      className="group block relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#F5F2ED] dark:bg-gray-900 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
    >
      <img
        src={imgSrc}
        alt={category.name}
        loading="lazy"
        onError={() => setImgSrc('/hero/slide-1.svg')}
        className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/20 to-transparent pointer-events-none" />

      <div className="absolute inset-0 p-10 flex flex-col justify-end">
        <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-[#C5A059] mb-3">
          {String(index + 1).padStart(2, '0')} · {category.productCount} Items
        </p>
        <h3 className="font-editorial text-3xl font-medium text-white mb-4">
          {category.name}
        </h3>
        <p className="text-sm text-gray-300 line-clamp-2 max-w-xs opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 font-medium">
          {category.description}
        </p>
        
        <div className="mt-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-white opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
          Explore Collection
          <ArrowUpRight className="w-4 h-4 text-[#C5A059]" />
        </div>
      </div>
    </Link>
  )
}

