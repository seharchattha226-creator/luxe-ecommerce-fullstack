import Hero from '../components/home/Hero'
import BrandMarquee from '../components/home/BrandMarquee'
import FeaturedProducts from '../components/home/FeaturedProducts'
import Categories from '../components/home/Categories'
import NewArrivals from '../components/home/NewArrivals'
import Testimonials from '../components/home/Testimonials'
import Newsletter from '../components/home/Newsletter'

export default function HomePage() {
  return (
    <div className="cinematic-page">
      <Hero />
      <BrandMarquee />
      <FeaturedProducts />
      <Categories />
      <NewArrivals />
      <Testimonials />
      <Newsletter />
    </div>
  )
}
