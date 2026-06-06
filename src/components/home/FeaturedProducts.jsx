import ProductGrid from '../product/ProductGrid'

import SectionHeading from '../ui/SectionHeading'

import PremiumButton from '../ui/PremiumButton'

import CinematicSection from '../motion/CinematicSection'

import ScrollReveal from '../motion/ScrollReveal'

import { useProducts } from '../../hooks/useProducts'

import { ProductGridSkeleton } from '../ui/Skeleton'



export default function FeaturedProducts() {
  const { products, loading } = useProducts({ featured: 'true' })
  const featured = products.filter((p) => p.featured).slice(0, 4)

  if (loading) {
    return (
      <section className="bg-white dark:bg-black py-24 sm:py-32">
        <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
          <ProductGridSkeleton count={4} />
        </div>
      </section>
    )
  }

  if (!featured.length) return null

  return (
    <section id="featured" className="bg-[#FDFCFB] dark:bg-black section-padding" aria-labelledby="featured-heading">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-8 lg:px-12">
        <SectionHeading
          id="featured-heading"
          eyebrow="01 — Curated"
          title="Featured"
          titleAccent="Collection"
          description="Objects of desire — hand-selected by our creative directors for silhouette, material, and lasting relevance."
          className="mb-16 sm:mb-20 lg:mb-24"
          action={<PremiumButton to="/products" variant="secondary">View all</PremiumButton>}
        />

        <ProductGrid products={featured} animated />

        <div className="mt-24 grid sm:grid-cols-3 gap-8 p-12 rounded-3xl border border-[#E5E1DA] dark:border-gray-900 bg-white dark:bg-[#141414] shadow-sm">
          {[
            { label: 'Complimentary shipping', value: 'Worldwide' },
            { label: 'White-glove delivery', value: 'Express' },
            { label: '30-day returns', value: 'Guaranteed' },
          ].map((item) => (
            <div key={item.label} className="text-center sm:text-left">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#666666] font-bold mb-2">
                {item.label}
              </p>
              <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-white uppercase tracking-widest">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

