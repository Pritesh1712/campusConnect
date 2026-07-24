const Order = require('../models/Order');
const User = require('../models/User');
const { getIO } = require('../socket');

// @desc    Get all orders available for delivery (unassigned, status: Accepted/Preparing)
// @route   GET /api/delivery/available
// @access  Private (delivery)
const getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      deliveryPerson: null,
      status: { $in: ['Accepted', 'Preparing'] },
    })
      .populate('user', 'name phone address')
      .populate('shop', 'name location')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders assigned to the current delivery person
// @route   GET /api/delivery/my
// @access  Private (delivery)
const getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryPerson: req.user._id })
      .populate('user', 'name phone address')
      .populate('shop', 'name location')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept (self-assign) a delivery
// @route   PATCH /api/delivery/:id/accept
// @access  Private (delivery)
const acceptDelivery = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.deliveryPerson) {
      return res.status(400).json({ message: 'Order already assigned to another delivery person' });
    }

    order.deliveryPerson = req.user._id;
    order.status = 'Picked Up';
    await order.save();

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

// @desc    Mark order as Delivered
// @route   PATCH /api/delivery/:id/deliver
// @access  Private (delivery)
const markDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (!order.deliveryPerson || order.deliveryPerson.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not assigned to you' });
    }

    order.status = 'Delivered';
    await order.save();

    try {
      getIO().to(`order_${order._id}`).emit('orderStatusUpdated', {
        orderId: order._id,
        status: 'Delivered',
      });
    } catch (_) {}

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active delivery persons for checkout assignment
// @route   GET /api/delivery/persons
// @access  Private (user)
const getAvailablePersons = async (req, res) => {
  try {
    const persons = await User.find({ role: 'delivery', isBlocked: false }).select('name phone');
    res.json(persons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update delivery payment mode
// @route   PUT /api/delivery/payment-mode
// @access  Private (delivery)
const updatePaymentMode = async (req, res) => {
  try {
    const { mode } = req.body;
    if (!['per_order', 'weekly'].includes(mode)) {
      return res.status(400).json({ message: 'Invalid payment mode' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.deliveryPaymentMode = mode;
    await user.save();

    res.json({ message: 'Payment mode updated', mode: user.deliveryPaymentMode });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAvailableOrders, getMyDeliveries, acceptDelivery, markDelivered, getAvailablePersons, updatePaymentMode };
