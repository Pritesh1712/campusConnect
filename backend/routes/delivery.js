const express = require('express');
const router = express.Router();
const {
  getAvailableOrders, getMyDeliveries, acceptDelivery, markDelivered, getAvailablePersons, updatePaymentMode
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/auth');

// Available to shopkeepers assigning orders
router.get('/persons', protect, authorize('shopkeeper'), getAvailablePersons);

// All routes below require delivery role
router.use(protect, authorize('delivery'));

router.get('/available', getAvailableOrders);
router.get('/my', getMyDeliveries);
router.patch('/:id/accept', acceptDelivery);
router.patch('/:id/deliver', markDelivered);
router.put('/payment-mode', updatePaymentMode);

module.exports = router;
