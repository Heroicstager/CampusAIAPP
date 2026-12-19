/**
 * CAMPUSAIAPP - PRODUCT CATALOG SEEDER
 * File: backend/seed/seedProducts.js
 *
 * Target: 100 total products
 * Database: MongoDB
 *
 * Features:
 * - Preserves existing products
 * - Adds missing products only
 * - Does not delete existing records
 * - Supports repeated runs
 * - Uses online image URLs
 */

require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('../models/Product');

const TARGET_TOTAL = 100;

const IMAGE_IDS = [
  'photo-1608248543803-ba4f8c70ae0b',
  'photo-1596462502278-27bfdc403348',
  'photo-1601049541289-9b1b7bbbfe19',
  'photo-1611930022073-b7a4ba5fcccd',
  'photo-1598440947619-2c35fc9aa908',
  'photo-1608571423902-eed4a5ad8108',
  'photo-1556229010-6c3f2c9ca5f8',
  'photo-1571781926291-c477ebfd024b',
  'photo-1596755389378-c31d21fd1273',
  'photo-1600612253971-422e7f7faeb6',
  'photo-1600185365483-26d7a4cc7519',
  'photo-1592878940526-0214b0f374f6',
  'photo-1612817288484-6f916006741a',
  'photo-1570194065650-d99fb4bedf0a',
  'photo-1604654894610-df63bc536371',
  'photo-1599305090598-fe179d501227',
  'photo-1620916566398-39f1143ab7be',
  'photo-1631730359585-38a4935cbec4'
];

function imageUrl(index) {
  return `https://images.unsplash.com/${IMAGE_IDS[index % IMAGE_IDS.length]}?auto=format&fit=crop&w=800&q=80`;
}

/*
 * Product format:
 * [name, brand, category, selling price, original price]
 */

const additions = [
  // ==================== SKINCARE ====================

  ['10% Niacinamide Face Serum', 'The Ordinary', 'Skincare', 650, 750],
  ['Hyaluronic Acid Hydration Serum', 'L’Oréal Paris', 'Skincare', 599, 699],
  ['Gentle Foaming Face Cleanser', 'Cetaphil', 'Skincare', 399, 450],
  ['Barrier Repair Moisturizer', 'CeraVe', 'Skincare', 799, 899],
  ['Retinol Night Renewal Cream', 'L’Oréal Paris', 'Skincare', 899, 1099],
  ['Aloe Soothing Gel', 'CampusAI Beauty', 'Skincare', 199, 249],
  ['Rose Water Facial Toner', 'Good Vibes', 'Skincare', 175, 225],
  ['Cleansing Balm', 'Plum', 'Skincare', 449, 549],
  ['Hydrating Sheet Mask', 'Innisfree', 'Skincare', 120, 150],
  ['Under-Eye Hydration Cream', 'Mamaearth', 'Skincare', 349, 399],
  ['SPF 50 Daily Sunscreen', 'Minimalist', 'Skincare', 399, 499],
  ['Vitamin E Face Moisturizer', 'Plum', 'Skincare', 425, 525],
  ['Charcoal Deep Clean Face Wash', 'Himalaya', 'Skincare', 175, 210],
  ['Nourishing Lip Treatment', 'Laneige', 'Skincare', 650, 750],
  ['Brightening Face Mask', 'Good Vibes', 'Skincare', 225, 275],
  ['Ceramide Daily Face Lotion', 'Dot & Key', 'Skincare', 449, 549],
  ['Salicylic Acid Face Cleanser', 'Minimalist', 'Skincare', 299, 399],
  ['Vitamin C Brightening Essence', 'Foxtale', 'Skincare', 499, 599],
  ['Oil-Free Green Tea Moisturizer', 'Neutrogena', 'Skincare', 475, 575],
  ['Gentle Micellar Cleansing Water', 'Garnier', 'Skincare', 299, 349],

  // ==================== MAKEUP ====================

  ['Matte Liquid Foundation', 'Maybelline New York', 'Makeup', 549, 699],
  ['Fit Me Concealer', 'Maybelline New York', 'Makeup', 399, 499],
  ['Silky Compact Powder', 'Lakmé', 'Makeup', 275, 325],
  ['Peach Pop Powder Blush', 'Swiss Beauty', 'Makeup', 249, 299],
  ['Glow Beam Highlighter', 'e.l.f. Cosmetics', 'Makeup', 499, 599],
  ['Waterproof Black Eyeliner', 'Lakmé', 'Makeup', 299, 349],
  ['Lash Lift Mascara', 'Maybelline New York', 'Makeup', 499, 599],
  ['Glass Shine Lip Gloss', 'NYX Professional Makeup', 'Makeup', 475, 550],
  ['Dewy Makeup Setting Spray', 'Colorbar', 'Makeup', 499, 599],
  ['Smooth Grip Makeup Primer', 'Insight Cosmetics', 'Makeup', 225, 275],
  ['Velvet Matte Lipstick', 'SUGAR Cosmetics', 'Makeup', 399, 499],
  ['Everyday Nude Eyeshadow Palette', 'Swiss Beauty', 'Makeup', 349, 449],
  ['Intense Black Kajal Pencil', 'Faces Canada', 'Makeup', 199, 249],
  ['Precision Brow Definer', 'Nykaa Cosmetics', 'Makeup', 299, 399],
  ['Cream Blush Stick', 'MARS', 'Makeup', 249, 349],
  ['Loose Setting Powder', 'Kay Beauty', 'Makeup', 599, 699],
  ['Peach Color Corrector', 'L.A. Girl', 'Makeup', 399, 499],
  ['Glossy Nail Lacquer', 'Colorbar', 'Makeup', 149, 199],
  ['Soft Makeup Blender Sponge', 'CampusAI Beauty', 'Makeup', 129, 179],
  ['Gentle Makeup Remover', 'Garnier', 'Makeup', 249, 299],

  // ==================== HAIRCARE ====================

  ['Anti-Dandruff Shampoo', 'Head & Shoulders', 'Haircare', 299, 349],
  ['Daily Smooth Conditioner', 'Dove', 'Haircare', 249, 299],
  ['Deep Repair Hair Mask', 'L’Oréal Paris', 'Haircare', 499, 599],
  ['Leave-In Detangling Cream', 'Mamaearth', 'Haircare', 349, 399],
  ['Argan Hair Nourishing Oil', 'Streax', 'Haircare', 199, 249],
  ['Heat Protection Spray', 'TRESemmé', 'Haircare', 399, 499],
  ['Curl Defining Cream', 'Arata', 'Haircare', 449, 549],
  ['Scalp Massage Serum', 'CampusAI Beauty', 'Haircare', 399, 499],
  ['Anti-Frizz Hair Serum', 'Livon', 'Haircare', 199, 249],
  ['Onion Hair Cleansing Shampoo', 'WOW Skin Science', 'Haircare', 349, 449],
  ['Dry Shampoo Fresh Volume', 'Batiste', 'Haircare', 499, 599],
  ['Keratin Smooth Conditioner', 'TRESemmé', 'Haircare', 299, 399],
  ['Rosemary Scalp Care Oil', 'CampusAI Beauty', 'Haircare', 299, 399],
  ['Flexible Hold Hair Spray', 'Schwarzkopf', 'Haircare', 449, 549],

  // ==================== FRAGRANCE ====================

  ['Floral Eau de Parfum', 'Bella Vita Luxury', 'Fragrance', 599, 799],
  ['Fresh Citrus Body Mist', 'The Body Shop', 'Fragrance', 499, 599],
  ['Woody Musk Perfume', 'Skinn by Titan', 'Fragrance', 1295, 1495],
  ['Pocket Perfume Spray', 'Engage', 'Fragrance', 199, 249],
  ['Rose Oud Eau de Parfum', 'Ajmal', 'Fragrance', 899, 1099],
  ['Vanilla Body Mist', 'Plum', 'Fragrance', 399, 499],
  ['Ocean Fresh Deodorant', 'Nivea', 'Fragrance', 199, 249],
  ['Fresh Musk Pocket Fragrance', 'Engage', 'Fragrance', 175, 225],

  // ==================== BATH & BODY ====================

  ['Shea Body Lotion', 'Nivea', 'Bath & Body', 275, 325],
  ['Coffee Body Scrub', 'mCaffeine', 'Bath & Body', 349, 449],
  ['Gentle Shower Gel', 'Dove', 'Bath & Body', 225, 275],
  ['Whipped Body Butter', 'The Body Shop', 'Bath & Body', 895, 1095],
  ['Daily Hand Cream', 'Vaseline', 'Bath & Body', 99, 129],
  ['Cocoa Nourishing Body Lotion', 'Vaseline', 'Bath & Body', 199, 249],
  ['Refreshing Exfoliating Body Wash', 'Dove', 'Bath & Body', 299, 349],
  ['Moisturizing Foot Cream', 'Himalaya', 'Bath & Body', 125, 175],

  // ==================== WELLNESS ====================

  ['Daily Wellness Aloe Drink', 'CampusAI Wellness', 'Wellness', 199, 249],
  ['Travel Beauty Essentials Kit', 'CampusAI Beauty', 'Wellness', 499, 649],
  ['Reusable Makeup Removal Pads', 'CampusAI Beauty', 'Wellness', 199, 299],
  ['Soft Beauty Headband', 'CampusAI Beauty', 'Wellness', 149, 199],
  ['Satin Hair Scrunchie Set', 'CampusAI Beauty', 'Wellness', 199, 249],

  // ==================== EXTRA SKINCARE ====================

  ['Oil-Control Clay Face Mask', 'Mamaearth', 'Skincare', 299, 399],
  ['Cica Calming Face Gel', 'The Face Shop', 'Skincare', 499, 599],
  ['Pimple Cover Patches', 'COSRX', 'Skincare', 299, 399],
  ['Mineral Daily Sun Protection', 'Re’equil', 'Skincare', 495, 595],
  ['Overnight Lip Sleeping Mask', 'Laneige', 'Skincare', 650, 750],
  ['Peptide Firming Face Serum', 'The Ordinary', 'Skincare', 799, 899],
  ['Hydrating Face Mist', 'Plum', 'Skincare', 249, 299],

  // ==================== EXTRA MAKEUP ====================

  ['Rose Nude Lip Crayon', 'Faces Canada', 'Makeup', 299, 399],
  ['Waterproof Liquid Lip Colour', 'Maybelline New York', 'Makeup', 449, 549],
  ['Soft Brown Eyebrow Pencil', 'Swiss Beauty', 'Makeup', 129, 179],
  ['Everyday Makeup Brush Set', 'CampusAI Beauty', 'Makeup', 499, 699],
  ['Shimmer Liquid Eyeshadow', 'Colorbar', 'Makeup', 399, 499],
  ['Natural Finish BB Cream', 'Lakmé', 'Makeup', 299, 349],

  // ==================== EXTRA HAIRCARE ====================

  ['Daily Nourishing Hair Oil', 'Parachute', 'Haircare', 199, 249],
  ['Strengthening Hair Conditioner', 'L’Oréal Paris', 'Haircare', 349, 449],
  ['Gentle Daily Hair Shampoo', 'Dove', 'Haircare', 249, 299],
  ['Detangling Wide-Tooth Comb', 'CampusAI Beauty', 'Haircare', 99, 149],

  // ==================== EXTRA BODYCARE ====================

  ['Lavender Relaxing Bath Salts', 'CampusAI Beauty', 'Bath & Body', 299, 349],
  ['Gentle Body Polish', 'mCaffeine', 'Bath & Body', 349, 449],
  ['Fresh Shower Moisturizing Cream', 'Nivea', 'Bath & Body', 249, 299],

  // ==================== FINAL PRODUCTS ====================

  ['Glow Daily Face Moisturizer', 'Foxtale', 'Skincare', 399, 499],
  ['Everyday Kajal Duo', 'Lakmé', 'Makeup', 249, 299],
  ['Frizz Control Styling Cream', 'Streax', 'Haircare', 249, 299],
  ['Fresh Floral Fragrance Mist', 'Bella Vita Luxury', 'Fragrance', 349, 449],
  ['Compact Travel Vanity Pouch', 'CampusAI Beauty', 'Wellness', 299, 399]
];

const CATEGORY_DETAILS = {
  Skincare: {
    description: 'A skincare product for everyday beauty and personal-care routines.',
    ingredients: [],
    skinType: ['All'],
    concerns: ['Daily skincare'],
    benefits: ['Supports an everyday skincare routine']
  },

  Makeup: {
    description: 'A makeup product for beauty, personal styling and everyday looks.',
    ingredients: [],
    skinType: ['All'],
    concerns: ['Makeup'],
    benefits: ['Supports everyday makeup routines']
  },

  Haircare: {
    description: 'A haircare product for everyday grooming and styling.',
    ingredients: [],
    skinType: [],
    concerns: ['Haircare'],
    benefits: ['Supports everyday haircare']
  },

  Fragrance: {
    description: 'A fragrance product for personal grooming and everyday wear.',
    ingredients: [],
    skinType: [],
    concerns: [],
    benefits: ['Personal fragrance']
  },

  'Bath & Body': {
    description: 'A bath and body product for everyday personal care.',
    ingredients: [],
    skinType: ['All'],
    concerns: ['Body care'],
    benefits: ['Supports everyday body care']
  },

  Wellness: {
    description: 'A beauty accessory or wellness item for an everyday self-care routine.',
    ingredients: [],
    skinType: [],
    concerns: [],
    benefits: ['Everyday self-care']
  }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function main() {
  const uri =
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/campusaiapp';

  await mongoose.connect(uri);

  console.log(
    `MongoDB Connected: ${mongoose.connection.host}/${mongoose.connection.name}`
  );

  let currentCount = await Product.countDocuments();

  console.log(`Products before update: ${currentCount}`);

  if (currentCount >= TARGET_TOTAL) {
    console.log(
      `The database already contains ${currentCount} products. No products added.`
    );
    return;
  }

  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < additions.length; i++) {
    currentCount = await Product.countDocuments();

    if (currentCount >= TARGET_TOTAL) {
      break;
    }

    const [name, brand, category, price, originalPrice] = additions[i];

    // Skip if a product with the same name and brand already exists.
    const existing = await Product.findOne({
      name: {
        $regex: `^${escapeRegex(name)}$`,
        $options: 'i'
      },
      brand: {
        $regex: `^${escapeRegex(brand)}$`,
        $options: 'i'
      }
    })
      .select('_id')
      .lean();

    if (existing) {
      skipped++;
      continue;
    }

    const categoryDetails = CATEGORY_DETAILS[category];

    if (!categoryDetails) {
      throw new Error(`Invalid product category: ${category}`);
    }

    const product = {
      name,
      brand,
      category,

      description: `${name} by ${brand}. ${categoryDetails.description}`,

      price,
      originalPrice,

      discount: Math.max(
        0,
        Math.round((1 - price / originalPrice) * 100)
      ),

      rating: Number((4 + (i % 6) * 0.1).toFixed(1)),
      reviewCount: 50 + ((i * 37) % 1800),

      image: imageUrl(i),

      ingredients: categoryDetails.ingredients,
      skinType: categoryDetails.skinType,
      concerns: categoryDetails.concerns,

      availability: true,
      stock: 15 + ((i * 7) % 50),

      tags: [
        name.toLowerCase(),
        category.toLowerCase()
      ],

      benefits: categoryDetails.benefits
    };

    await Product.create(product);

    inserted++;

    console.log(
      `Added ${currentCount + 1}/${TARGET_TOTAL}: ${brand} - ${name}`
    );
  }

  const finalCount = await Product.countDocuments();

  console.log('\n========== CATALOG UPDATE COMPLETE ==========');
  console.log(`Products added: ${inserted}`);
  console.log(`Existing products skipped: ${skipped}`);
  console.log(`Final product count: ${finalCount}`);

  if (finalCount < TARGET_TOTAL) {
    console.warn(
      `Target not reached. Current count: ${finalCount}. Add more unique products to the additions array.`
    );
  } else {
    console.log('SUCCESS: The 100-product target has been reached.');
  }
}

main()
  .catch((error) => {
    console.error('Catalog seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });n