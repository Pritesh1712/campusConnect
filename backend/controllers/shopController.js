const Shop = require('../models/Shop');
const User = require('../models/User');

// @desc    Create a new shop (shopkeeper)
// @route   POST /api/shops
// @access  Private (shopkeeper)
const createShop = async (req, res) => {
  try {
    // A shopkeeper can only have one shop
    const existingShop = await Shop.findOne({ owner: req.user._id });
    if (existingShop) {
      return res.status(400).json({ message: 'You already have a shop registered' });
    }

    const { name, description, category, location } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const shop = await Shop.create({
      name,
      description,
      category,
      location,
      image,
      owner: req.user._id,
    });

    res.status(201).json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all approved shops (public)
// @route   GET /api/shops
// @access  Public
const getShops = async (req, res) => {
  try {
    const shops = await Shop.find({ isApproved: true }).populate('owner', 'name email');
    res.json(shops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single shop by ID (public)
// @route   GET /api/shops/:id
// @access  Public
const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('owner', 'name email phone');
    if (!shop) return res.status(404).json({ message: 'Shop not found' });
    res.json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get the logged-in shopkeeper's own shop
// @route   GET /api/shops/my
// @access  Private (shopkeeper)
const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: 'You have not registered a shop yet' });
    res.json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update shop details (shopkeeper)
// @route   PUT /api/shops/:id
// @access  Private (shopkeeper)
const updateShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });

    // Only the owner can update
    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this shop' });
    }

    shop.name = req.body.name || shop.name;
    shop.description = req.body.description || shop.description;
    shop.category = req.body.category || shop.category;
    shop.location = req.body.location || shop.location;
    shop.isOpen = req.body.isOpen !== undefined ? req.body.isOpen : shop.isOpen;

    if (req.file) {
      shop.image = `/uploads/${req.file.filename}`;
    }

    const updated = await shop.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a shop
// @route   DELETE /api/shops/:id
// @access  Private (admin)
const deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });
    await shop.deleteOne();
    res.json({ message: 'Shop deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createShop, getShops, getShopById, getMyShop, updateShop, deleteShop };
