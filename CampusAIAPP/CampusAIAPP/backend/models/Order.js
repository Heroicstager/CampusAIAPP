const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  quantity: Number,
  image: String,
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: String, unique: true },
    items: [orderItemSchema],
    subtotal: Number,
    discount: Number,
    deliveryCharge: Number,
    total: Number,
    shippingAddress: {
      fullName: String,
      mobile: String,
      address: String,
      city: String,
      state: String,
      pinCode: String,
    },
    paymentMethod: { type: String, enum: ['COD', 'UPI', 'Card'], default: 'COD' },
    status: {
      type: String,
      enum: ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
