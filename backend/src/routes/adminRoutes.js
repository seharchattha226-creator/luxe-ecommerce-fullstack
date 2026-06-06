import express from 'express'
import {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  getAllOrders,
  updateOrderStatus,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/adminController.js'
import { protect, admin } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect, admin)

router.get('/dashboard', getDashboardStats)
router.get('/users', getAllUsers)
router.patch('/users/:id', updateUserRole)
router.get('/orders', getAllOrders)
router.patch('/orders/:id', updateOrderStatus)
router.get('/products', getAdminProducts)
router.post('/products', createProduct)
router.put('/products/:id', updateProduct)
router.delete('/products/:id', deleteProduct)

export default router
