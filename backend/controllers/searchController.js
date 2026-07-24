const Product = require('../models/Product');
const Shop = require('../models/Shop');

// @desc    Search products and shops by keyword
// @route   GET /api/search?q=keyword
// @access  Public
const search = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const regex = new RegExp(q, 'i'); // case-insensitive

    const [products, shops] = await Promise.all([
      Product.find({ name: regex, isAvailable: true }).populate('shop', 'name isApproved').limit(20),
      Shop.find({ name: regex, isApproved: true }).limit(10),
    ]);

    // Filter products from approved shops only
    const filteredProducts = products.filter(
      (p) => p.shop && p.shop.isApproved
    );

    res.json({ products: filteredProducts, shops });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { search };
