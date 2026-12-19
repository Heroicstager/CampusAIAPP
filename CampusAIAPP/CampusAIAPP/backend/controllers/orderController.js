const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const generateOrderId = () => {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CAI-${ts}-${rand}`;
};

exports.placeOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'COD' } = req.body;
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.mobile || !shippingAddress.address) {
      return res.status(400).json({ message: 'Complete shipping address is required.' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    const validItems = cart.items.filter((i) => i.product && i.product.availability);
    if (!validItems.length) {
      return res.status(400).json({ message: 'No available products in cart.' });
    }

    const orderItems = validItems.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      image: i.product.image,
    }));

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const discount = 0;
    const deliveryCharge = subtotal >= 499 ? 0 : 49;
    const total = subtotal - discount + deliveryCharge;

    const order = await Order.create({
      user: req.user._id,
      orderId: generateOrderId(),
      items: orderItems,
      subtotal,
      discount,
      deliveryCharge,
      total,
      shippingAddress,
      paymentMethod,
      status: 'Placed',
    });

    // Reduce stock
    for (const item of validItems) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Order placed successfully!',
      order: {
        orderId: order.orderId,
        total: order.total,
        status: order.status,
        items: order.items,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({ message: 'Failed to place order.' });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Failed to fetch orders.' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch order.' });
  }
};
