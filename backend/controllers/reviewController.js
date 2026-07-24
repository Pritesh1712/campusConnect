const Review = require('../models/Review');
const Product = require('../models/Product');
const Shop = require('../models/Shop');

// Helper: recalculate avg rating for product or shop
const recalcRating = async (targetId, targetType) => {
  const filter = targetType === 'product' ? { product: targetId } : { shop: targetId };
  const reviews = await Review.find(filter);

  const avg = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  if (targetType === 'product') {
    await Product.findByIdAndUpdate(targetId, { rating: avg.toFixed(1), numReviews: reviews.length });
  } else {
    await Shop.findByIdAndUpdate(targetId, { rating: avg.toFixed(1), numReviews: reviews.length });
  }
};

// @desc    Add a review for a product or shop
// @route   POST /api/reviews
// @access  Private (user)
const addReview = async (req, res) => {
  try {
    const { productId, shopId, rating, comment } = req.body;

    if (!productId && !shopId) {
      return res.status(400).json({ message: 'Provide either productId or shopId' });
    }

    // Prevent duplicate reviews
    const filter = { user: req.user._id };
    if (productId) filter.product = productId;
    if (shopId) filter.shop = shopId;

    const existing = await Review.findOne(filter);
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this' });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId || null,
      shop: shopId || null,
      rating: Number(rating),
      comment,
    });

    // Update ratings
    if (productId) await recalcRating(productId, 'product');
    if (shopId) await recalcRating(shopId, 'shop');

    await review.populate('user', 'name');
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a shop
// @route   GET /api/reviews/shop/:shopId
// @access  Public
const getShopReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ shop: req.params.shopId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a review (admin only)
// @route   DELETE /api/reviews/:id
// @access  Private (admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await review.deleteOne();
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addReview, getProductReviews, getShopReviews, deleteReview };
