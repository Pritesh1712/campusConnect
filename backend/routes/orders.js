const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getShopOrders,
  getOrderById, updateOrderStatus, getAllOrders,
  createRazorpayOrder, verifyRazorpayPayment, assignDeliveryPerson
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

// User
router.post('/', protect, authorize('user'), createOrder);
router.post('/razorpay/create', protect, authorize('user'), createRazorpayOrder);
router.post('/razorpay/verify', protect, authorize('user'), verifyRazorpayPayment);
router.get('/my', protect, authorize('user'), getMyOrders);

// Shopkeeper
router.get('/shop', protect, authorize('shopkeeper'), getShopOrders);

// Admin
router.get('/all', protect, authorize('admin'), getAllOrders);

// Status update (shopkeeper, delivery, admin can update)
router.patch('/:id/status', protect, authorize('shopkeeper', 'delivery', 'admin'), updateOrderStatus);

// Assign delivery person (shopkeeper)
router.patch('/:id/assign', protect, authorize('shopkeeper'), assignDeliveryPerson);

// Any authenticated user can view order detail (with access control in controller)
router.get('/:id', protect, getOrderById);

module.exports = router;
