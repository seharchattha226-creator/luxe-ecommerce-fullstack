import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Product from '../models/Product.js'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const productsPath = path.resolve(
  __dirname,
  '../../../src/data/products.json'
)

const newProducts = [
  {
    name: "Luxury Silk Scarf",
    description: "Hand-woven pure silk scarf with intricate floral patterns. A perfect accessory for any formal occasion.",
    price: 120,
    discountPrice: 95,
    category: "accessories",
    brand: "LUXE",
    sku: "ACC-SILK-001",
    status: "active",
    tags: ["luxury", "silk"],
    colors: ["Gold", "Navy", "Crimson"],
    sizes: ["One Size"],
    images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80"],
    stock: 50,
    featured: true
  },
  {
    name: "Classic Leather Loafers",
    description: "Timeless leather loafers handcrafted from premium Italian calfskin. Features a cushioned footbed for all-day comfort.",
    price: 250,
    discountPrice: null,
    category: "footwear",
    brand: "LUXE Footwear",
    sku: "FTW-LEA-002",
    status: "active",
    tags: ["classic", "leather"],
    colors: ["Black", "Tan"],
    sizes: ["8", "9", "10", "11"],
    images: ["https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80"],
    stock: 30,
    featured: false
  },
  {
    name: "Organic Cotton Hoodie",
    description: "Eco-friendly hoodie made from 100% organic cotton. Heavyweight fabric with a soft brushed interior.",
    price: 85,
    discountPrice: 65,
    category: "apparel",
    brand: "EcoLUXE",
    sku: "APP-ORG-003",
    status: "active",
    tags: ["eco-friendly", "casual"],
    colors: ["Olive", "Grey", "Black"],
    sizes: ["S", "M", "L", "XL"],
    images: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80"],
    stock: 100,
    featured: true
  },
  {
    name: "Minimalist Wall Clock",
    description: "Sleek and silent wall clock with a brushed aluminum frame. Perfect for modern home or office decor.",
    price: 60,
    discountPrice: null,
    category: "home",
    brand: "LUXE Home",
    sku: "HOM-CLK-004",
    status: "active",
    tags: ["minimalist", "decor"],
    colors: ["Silver", "Black"],
    sizes: ["One Size"],
    images: ["https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&q=80"],
    stock: 25,
    featured: false
  },
  {
    name: "Wireless Charging Pad",
    description: "Fast wireless charging pad compatible with all Qi-enabled devices. Features a premium fabric finish.",
    price: 45,
    discountPrice: 35,
    category: "electronics",
    brand: "LUXE Tech",
    sku: "ELE-CHG-005",
    status: "active",
    tags: ["tech", "essential"],
    colors: ["Dark Grey", "Light Grey"],
    sizes: ["One Size"],
    images: ["https://images.unsplash.com/photo-1586810165616-94c631fc2f79?w=800&q=80"],
    stock: 150,
    featured: false
  },
  {
    name: "Premium Skin Serum",
    description: "Advanced anti-aging skin serum with hyaluronic acid and Vitamin C. Dermatologist tested.",
    price: 75,
    discountPrice: null,
    category: "beauty",
    brand: "LUXE Beauty",
    sku: "BTY-SER-006",
    status: "active",
    tags: ["skincare", "premium"],
    colors: ["Clear"],
    sizes: ["30ml"],
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80"],
    stock: 80,
    featured: true
  },
  {
    name: "Tailored Wool Blazer",
    description: "Slim-fit blazer made from high-quality merino wool. Features a modern silhouette and premium lining.",
    price: 320,
    discountPrice: 280,
    category: "apparel",
    brand: "LUXE Tailors",
    sku: "APP-WOL-007",
    status: "active",
    tags: ["formal", "wool"],
    colors: ["Charcoal", "Navy"],
    sizes: ["38R", "40R", "42R", "44R"],
    images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80"],
    stock: 20,
    featured: true
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Double-walled vacuum insulated water bottle. Keeps drinks cold for 24 hours or hot for 12 hours.",
    price: 35,
    discountPrice: null,
    category: "accessories",
    brand: "LUXE Active",
    sku: "ACC-WTR-008",
    status: "active",
    tags: ["active", "sustainable"],
    colors: ["Silver", "Black", "Blue"],
    sizes: ["500ml", "750ml"],
    images: ["https://images.unsplash.com/photo-1551462147-3a882dc52fad?q=80&w=800"],
    stock: 200,
    featured: false
  }
]

const seed = async () => {
  try {
    await connectDB()

    // 1. Load original products from frontend JSON
    const raw = fs.readFileSync(productsPath, 'utf-8')
    const originalProducts = JSON.parse(raw).map(({ id, price, originalPrice, ...rest }) => {
      return {
        ...rest,
        price: originalPrice || price,
        discountPrice: originalPrice ? price : null,
        stock: 100,
        status: 'active'
      }
    })

    // 2. Prepare combined products
    const allProductsToSeed = [...originalProducts]
    
    // Add new products with generated slugs
    newProducts.forEach(p => {
      const slug = p.name.toLowerCase().split(' ').join('-')
      allProductsToSeed.push({ ...p, slug })
    })

    // 3. Clear and Seed
    await Product.deleteMany()
    await Product.insertMany(allProductsToSeed)
    console.log(`Successfully seeded ${allProductsToSeed.length} products total.`)

    // Ensure admin user exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@luxe.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456'
    
    let admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      await User.create({
        name: 'LUXE Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isEmailVerified: true,
      })
      console.log('Admin user created:', adminEmail)
    }

    console.log('Seed completed successfully')
    process.exit(0)
  } catch (error) {
    console.error('Seed failed:', error.message)
    process.exit(1)
  }
}

seed()
