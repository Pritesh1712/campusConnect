const express = require('express');
const router = express.Router();
const {
  getAllUsers, toggleBlockUser, deleteUser,
  getAllShops, approveShop, getStats
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.get('/shops', getAllShops);
router.patch('/shops/:id/approve', approveShop);

module.exports = router;
