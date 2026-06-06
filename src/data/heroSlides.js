/** Hero carousel — local JPGs in /public/hero with SVG fallback */
export const heroSlides = [
  {
    id: 1,
    image: '/hero/slide-1.jpg',
    fallback: '/hero/slide-1.svg',
    tag: 'Modern Living',
    title: 'Designed For Modern Life',
    subtitle:
      'Curated essentials for your home, wardrobe, and everyday — where minimal design meets premium quality.',
    primaryCta: { label: 'Shop Collection', to: '/products' },
    secondaryCta: { label: 'New Arrivals', to: '/products?sort=newest' },
  },
  {
    id: 2,
    image: '/hero/slide-2.jpg',
    fallback: '/hero/slide-2.svg',
    tag: 'Urban Essentials',
    title: 'Live With Intention',
    subtitle:
      'Refined pieces built for the pace of city life — versatile, timeless, and effortlessly polished.',
    primaryCta: { label: 'Explore Apparel', to: '/products?category=apparel' },
    secondaryCta: { label: 'Shop Footwear', to: '/products?category=footwear' },
  },
  {
    id: 3,
    image: '/hero/slide-3.jpg',
    fallback: '/hero/slide-3.svg',
    tag: 'Spring 2026',
    title: 'Elevate Your Space',
    subtitle:
      'Thoughtfully selected home and lifestyle products that bring calm, beauty, and function to every room.',
    primaryCta: { label: 'Shop Home', to: '/products?category=home' },
    secondaryCta: { label: 'Best Sellers', to: '/products?sort=rating' },
  },
]
