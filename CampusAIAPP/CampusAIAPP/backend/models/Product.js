const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Makeup', 'Skincare', 'Haircare', 'Fragrance', 'Bath & Body', 'Wellness'],
    },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    image: { type: String, required: true },
    ingredients: [{ type: String }],
    skinType: [{ type: String }],
    concerns: [{ type: String }],
    availability: { type: Boolean, default: true },
    stock: { type: Number, default: 50 },
    tags: [{ type: String }],
    benefits: [{ type: String }],
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
