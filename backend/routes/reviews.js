const express = require('express');
const router = express.Router();
const { addReview, getProductReviews, getShopReviews, deleteReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('user'), addReview);
router.get('/product/:productId', getProductReviews);
router.get('/shop/:shopId', getShopReviews);
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
