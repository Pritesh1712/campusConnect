const Order = require('../models/Order');
const Product = require('../models/Product');
const { getIO } = require('../socket');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Razorpay instance
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
// @desc    Place a new order
// @route   POST /api/orders
// @access  Private (user)
const createOrder = async (req, res) => {
  try {
    const { shopId, items, deliveryAddress, note, deliveryPerson, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    // Calculate total from DB prices (do not trust client)
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      });

      totalAmount += product.price * item.quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      shop: shopId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      paymentMethod: 'Online',
      note: note || '',
      deliveryPerson: deliveryPerson || null,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    // Notify shop via socket
    try {
      getIO().emit('newOrder', { orderId: order._id, shopId });
    } catch (_) {}

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's orders
// @route   GET /api/orders/my
// @access  Private (user)
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('shop', 'name image')
      .populate('deliveryPerson', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders for a shop (shopkeeper)
// @route   GET /api/orders/shop
// @access  Private (shopkeeper)
const getShopOrders = async (req, res) => {
  try {
    const Shop = require('../models/Shop');
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: 'No shop found' });

    const orders = await Order.find({ shop: shop._id })
      .populate('user', 'name email phone')
      .populate('deliveryPerson', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('shop', 'name image')
      .populate('deliveryPerson', 'name phone')
      .populate('items.product', 'name image price');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // User can only see their own; delivery person can see assigned; admin/shopkeeper can see all
    const isUser = req.user.role === 'user' && order.user._id.toString() !== req.user._id.toString();
    if (isUser) return res.status(403).json({ message: 'Not authorized' });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (shopkeeper, delivery, admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const validStatuses = ['Pending', 'Accepted', 'Preparing', 'Picked Up', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    order.status = status;
    await order.save();

    // Emit real-time update to the order room
    try {
      getIO().to(`order_${order._id}`).emit('orderStatusUpdated', {
        orderId: order._id,
        status: order.status,
      });
    } catch (_) {}

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Assign a delivery person to an order
// @route   PATCH /api/orders/:id/assign
// @access  Private (shopkeeper)
const assignDeliveryPerson = async (req, res) => {
  try {
    const { deliveryPersonId } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Validate shopkeeper ownership
    const Shop = require('../models/Shop');
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop || shop._id.toString() !== order.shop.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this order' });
    }

    order.deliveryPerson = deliveryPersonId;
    await order.save();

    // Optionally emit event so delivery person's dashboard refreshes
    try {
      getIO().emit('newDeliveryAssignment', { orderId: order._id, deliveryPersonId });
    } catch (_) {}

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders/all
// @access  Private (admin)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('shop', 'name')
      .populate('deliveryPerson', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create Razorpay order
// @route   POST /api/orders/razorpay/create
// @access  Private (user)
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }

    const options = {
      amount: Math.round(amount * 100), // amount in smallest currency unit (paise)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    // If using dummy keys, just simulate a successful order creation
    if (process.env.RAZORPAY_KEY_ID === 'rzp_test_YOUR_KEY_ID_HERE') {
      return res.json({
        id: `order_mock_${Date.now()}`,
        amount: options.amount,
        currency: options.currency
      });
    }

    const order = await razorpayInstance.orders.create(options);
    if (!order) return res.status(500).json({ message: 'Error creating Razorpay order' });
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/orders/razorpay/verify
// @access  Private (user)
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // If using dummy keys, simulate success
    if (process.env.RAZORPAY_KEY_ID === 'rzp_test_YOUR_KEY_ID_HERE') {
      return res.json({ message: 'Payment verified successfully (Mock)' });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      res.json({ message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ message: 'Invalid signature' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  createOrder, getMyOrders, getShopOrders, getOrderById, updateOrderStatus, getAllOrders,
  createRazorpayOrder, verifyRazorpayPayment, assignDeliveryPerson
};
