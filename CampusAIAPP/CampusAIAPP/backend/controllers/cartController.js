const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const items = cart.items
      .filter((i) => i.product)
      .map((i) => ({
        product: i.product,
        quantity: i.quantity,
        lineTotal: i.product.price * i.quantity,
      }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    res.json({ items, subtotal, itemCount: items.reduce((s, i) => s + i.quantity, 0) });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Failed to fetch cart.' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required.' });
    }
    const product = await Product.findById(productId);
    if (!product || !product.availability) {
      return res.status(404).json({ message: 'Product not available.' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const existing = cart.items.find((i) => i.product.toString() === productId);
    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity) });
    }
    await cart.save();
    await cart.populate('items.product');

    const items = cart.items
      .filter((i) => i.product)
      .map((i) => ({
        product: i.product,
        quantity: i.quantity,
        lineTotal: i.product.price * i.quantity,
      }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    res.json({ items, subtotal, message: 'Added to cart.' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Failed to add to cart.' });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: 'Product ID and quantity are required.' });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ message: 'Item not in cart.' });
    }
    if (Number(quantity) <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      item.quantity = Number(quantity);
    }
    await cart.save();
    await cart.populate('items.product');
    const items = cart.items
      .filter((i) => i.product)
      .map((i) => ({
        product: i.product,
        quantity: i.quantity,
        lineTotal: i.product.price * i.quantity,
      }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    res.json({ items, subtotal });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Failed to update cart.' });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();
    await cart.populate('items.product');
    const items = cart.items
      .filter((i) => i.product)
      .map((i) => ({
        product: i.product,
        quantity: i.quantity,
        lineTotal: i.product.price * i.quantity,
      }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    res.json({ items, subtotal, message: 'Removed from cart.' });
  } catch (error) {
    console.error('Remove cart error:', error);
    res.status(500).json({ message: 'Failed to remove from cart.' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ items: [], subtotal: 0, message: 'Cart cleared.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear cart.' });
  }
};
