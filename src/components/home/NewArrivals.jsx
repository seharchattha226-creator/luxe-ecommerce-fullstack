import { motion } from 'framer-motion'

import ProductGrid from '../product/ProductGrid'

import SectionHeading from '../ui/SectionHeading'

import PremiumButton from '../ui/PremiumButton'

import CinematicSection from '../motion/CinematicSection'

import ScrollReveal from '../motion/ScrollReveal'

import { useProducts } from '../../hooks/useProducts'

import { ProductGridSkeleton } from '../ui/Skeleton'



export default function NewArrivals() {
  const { products, loading } = useProducts({ isNew: 'true' })
  const newProducts = products.filter((p) => p.isNew).slice(0, 4)

  if (loading) {
    return (
      <section className="bg-white dark:bg-black py-24 sm:py-32 border-y border-gray-100 dark:border-gray-900">
        <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
          <ProductGridSkeleton count={4} />
        </div>
      </section>
    )
  }

  if (!newProducts.length) return null

  return (
    <section className="bg-white dark:bg-black section-padding border-y border-[#E5E1DA] dark:border-gray-900" aria-labelledby="new-arrivals-heading">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeading
          id="new-arrivals-heading"
          eyebrow="03 — Just Landed"
          title="New"
          titleAccent="Arrivals"
          description="Limited-run pieces — released in small batches for those who arrive first."
          className="mb-16 sm:mb-20 lg:mb-24"
          action={
            <div className="flex items-center gap-6">
              <span className="hidden sm:inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.3em] font-bold text-[#666666]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />
                Limited Batch
              </span>
              <PremiumButton to="/products?sort=newest" variant="secondary">
                Shop New In
              </PremiumButton>
            </div>
          }
        />

        <ProductGrid products={newProducts} animated />

        <div className="mt-24 relative overflow-hidden rounded-[2.5rem] bg-[#1A1A1A] p-12 sm:p-16 lg:p-20 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-[#C5A059]/10 to-transparent" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="text-center lg:text-left max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.4em] font-bold text-[#C5A059] mb-6">
                LUXE Club Early Access
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-white leading-tight mb-6">
                Be first. <span className="italic">Always.</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed font-medium">
                Members receive 48-hour early access to every limited release. Secure your silhouette before the world finds out.
              </p>
            </div>
            
            <PremiumButton to="/auth" variant="gold">
              Discover Exclusive
            </PremiumButton>
          </div>
        </div>
      </div>
    </section>
  )
}


