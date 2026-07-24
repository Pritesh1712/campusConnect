const express = require('express');
const router = express.Router();
const {
  createShop, getShops, getShopById, getMyShop, updateShop, deleteShop
} = require('../controllers/shopController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ✅ Specific named routes MUST come before /:id (parameterized) routes
// Otherwise Express would match /shopkeeper/my as id="shopkeeper"

// Shopkeeper — named routes first
router.get('/shopkeeper/my', protect, authorize('shopkeeper'), getMyShop);
router.post('/', protect, authorize('shopkeeper'), upload.single('image'), createShop);

// Public — parameterized routes after named ones
router.get('/', getShops);
router.get('/:id', getShopById);

// Shopkeeper / Admin — update & delete
router.put('/:id', protect, authorize('shopkeeper', 'admin'), upload.single('image'), updateShop);
router.delete('/:id', protect, authorize('admin'), deleteShop);

module.exports = router;
