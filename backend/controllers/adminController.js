const User = require('../models/User');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res) => {
  try {
    // Exclude admin accounts from the user management list
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Block / Unblock a user
// @route   PATCH /api/admin/users/:id/block
// @access  Private (admin)
const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Protect admin accounts — they can never be blocked
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot be blocked.' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: user.isBlocked });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Protect admin accounts — they can never be deleted via this API
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot be deleted.' });
    }

    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all shops (including unapproved)
// @route   GET /api/admin/shops
// @access  Private (admin)
const getAllShops = async (req, res) => {
  try {
    const shops = await Shop.find().populate('owner', 'name email').sort({ createdAt: -1 });
    res.json(shops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject a shop
// @route   PATCH /api/admin/shops/:id/approve
// @access  Private (admin)
const approveShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });

    shop.isApproved = req.body.isApproved;
    await shop.save();

    // If shop is approved, also approve the shopkeeper account
    if (req.body.isApproved) {
      await User.findByIdAndUpdate(shop.owner, { isApproved: true });
    }

    res.json({ message: `Shop ${shop.isApproved ? 'approved' : 'rejected'}`, shop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private (admin)
const getStats = async (req, res) => {
  try {
    const [users, shops, products, orders] = await Promise.all([
      User.countDocuments(),
      Shop.countDocuments({ isApproved: true }),
      Product.countDocuments(),
      Order.countDocuments(),
    ]);

    const pendingShops = await Shop.countDocuments({ isApproved: false });
    const pendingOrders = await Order.countDocuments({ status: 'Pending' });

    res.json({ users, shops, products, orders, pendingShops, pendingOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllUsers, toggleBlockUser, deleteUser, getAllShops, approveShop, getStats };
