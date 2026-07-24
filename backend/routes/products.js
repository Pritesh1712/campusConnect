const express = require('express');
const router = express.Router();
const {
  createProduct, getProductsByShop, getProductById,
  getMyProducts, updateProduct, deleteProduct
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ✅ Named/specific routes before parameterized /:id routes

// Shopkeeper — named routes first
router.get('/shopkeeper/my', protect, authorize('shopkeeper'), getMyProducts);
router.post('/', protect, authorize('shopkeeper'), upload.single('image'), createProduct);

// Public
router.get('/shop/:shopId', getProductsByShop);
router.get('/:id', getProductById);

// Update & delete
router.put('/:id', protect, authorize('shopkeeper', 'admin'), upload.single('image'), updateProduct);
router.delete('/:id', protect, authorize('shopkeeper', 'admin'), deleteProduct);

module.exports = router;
