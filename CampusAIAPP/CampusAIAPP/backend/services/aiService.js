require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
});

const { GoogleGenerativeAI } = require('@google/generative-ai');
const Product = require('../models/Product');

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const SYSTEM_PROMPT = `
You are CampusAI Beauty Assistant, the AI customer-service assistant for CampusAIAPP.

You help customers with:
- Skincare
- Makeup
- Haircare
- Fragrance
- Bath & Body
- Wellness
- Product comparisons
- Budget shopping
- Gift recommendations
- Orders, delivery, returns and payments

IMPORTANT RULES:
1. Recommend only products from the supplied catalog.
2. Never invent a product, price, brand, rating or discount.
3. Use the exact product names from the catalog.
4. Prices are in Indian Rupees (₹).
5. Keep responses friendly, helpful and easy to understand.
6. For medical/dermatology concerns, do not diagnose. Suggest consulting a qualified dermatologist when appropriate.
7. When a customer asks for products, recommend relevant products from the supplied catalog.
8. When a customer asks for a budget, respect the requested maximum price.
`;

function extractSearchTerms(message) {
  const lower = String(message || '').toLowerCase();

  const terms = {
    categories: [],
    skinTypes: [],
    concerns: [],
    maxPrice: null,
    keywords: [],
  };

  const categoryMap = {
    makeup: 'Makeup',
    lipstick: 'Makeup',
    foundation: 'Makeup',
    kajal: 'Makeup',
    eyeliner: 'Makeup',
    mascara: 'Makeup',
    blush: 'Makeup',
    compact: 'Makeup',
    highlighter: 'Makeup',
    primer: 'Makeup',
    'lip oil': 'Makeup',
    skincare: 'Skincare',
    serum: 'Skincare',
    moisturizer: 'Skincare',
    sunscreen: 'Skincare',
    toner: 'Skincare',
    cleanser: 'Skincare',
    'face wash': 'Skincare',
    'face cream': 'Skincare',
    haircare: 'Haircare',
    shampoo: 'Haircare',
    conditioner: 'Haircare',
    'hair serum': 'Haircare',
    'hair mask': 'Haircare',
    'hair tonic': 'Haircare',
    scalp: 'Haircare',
    fragrance: 'Fragrance',
    perfume: 'Fragrance',
    'body mist': 'Fragrance',
    'bath & body': 'Bath & Body',
    bath: 'Bath & Body',
    body: 'Bath & Body',
    lotion: 'Bath & Body',
    scrub: 'Bath & Body',
    'body wash': 'Bath & Body',
    wellness: 'Wellness',
    tea: 'Wellness',
    electrolytes: 'Wellness',
    vitamin: 'Wellness',
  };

  for (const [keyword, category] of Object.entries(categoryMap)) {
    if (
      lower.includes(keyword) &&
      !terms.categories.includes(category)
    ) {
      terms.categories.push(category);
    }
  }

  const skinTypes = [
    'oily',
    'dry',
    'combination',
    'sensitive',
    'normal',
    'acne-prone',
    'acne prone',
  ];

  for (const skinType of skinTypes) {
    if (lower.includes(skinType)) {
      terms.skinTypes.push(skinType);
    }
  }

  const concerns = [
    'acne',
    'pigmentation',
    'dark spots',
    'dark circles',
    'wrinkles',
    'fine lines',
    'anti-aging',
    'hydration',
    'dehydration',
    'glow',
    'dullness',
    'pores',
    'tan',
    'hair fall',
    'hair loss',
    'dandruff',
    'frizz',
    'dry hair',
    'dry lips',
    'rough hair',
    'damage',
    'sun protection',
    'spf',
    'oil control',
    'redness',
    'sensitive skin',
    'dry skin',
  ];

  for (const concern of concerns) {
    if (lower.includes(concern)) {
      terms.concerns.push(concern);
    }
  }

  const budgetPatterns = [
    /under\s*₹?\s*(\d+)/i,
    /below\s*₹?\s*(\d+)/i,
    /less than\s*₹?\s*(\d+)/i,
    /within\s*₹?\s*(\d+)/i,
    /budget\s*(?:of)?\s*₹?\s*(\d+)/i,
    /₹\s*(\d+)/i,
  ];

  for (const pattern of budgetPatterns) {
    const match = lower.match(pattern);

    if (match) {
      terms.maxPrice = Number(match[1]);
      break;
    }
  }

  terms.keywords = lower
    .replace(/[^\w\s₹]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 15);

  return terms;
}

async function findRelevantProducts(message, limit = 12) {
  const terms = extractSearchTerms(message);

  const baseFilter = {
    availability: { $ne: false },
  };

  const productsMap = new Map();

  if (terms.categories.length) {
    const categoryProducts = await Product.find({
      ...baseFilter,
      category: { $in: terms.categories },
      ...(terms.maxPrice
        ? { price: { $lte: terms.maxPrice } }
        : {}),
    })
      .sort({ rating: -1 })
      .limit(limit)
      .lean();

    for (const product of categoryProducts) {
      productsMap.set(product._id.toString(), product);
    }
  }

  if (terms.skinTypes.length || terms.concerns.length) {
    const conditions = [];

    if (terms.skinTypes.length) {
      conditions.push({
        skinType: {
          $in: terms.skinTypes.map(
            (value) => new RegExp(value, 'i')
          ),
        },
      });
    }

    if (terms.concerns.length) {
      conditions.push({
        concerns: {
          $in: terms.concerns.map(
            (value) => new RegExp(value, 'i')
          ),
        },
      });
    }

    if (conditions.length) {
      const targetedProducts = await Product.find({
        ...baseFilter,
        $or: conditions,
        ...(terms.maxPrice
          ? { price: { $lte: terms.maxPrice } }
          : {}),
      })
        .sort({ rating: -1 })
        .limit(limit)
        .lean();

      for (const product of targetedProducts) {
        productsMap.set(product._id.toString(), product);
      }
    }
  }

  if (terms.keywords.length) {
    const keywordConditions = [];

    for (const keyword of terms.keywords) {
      const regex = new RegExp(keyword, 'i');

      keywordConditions.push(
        { name: regex },
        { brand: regex },
        { tags: regex },
        { concerns: regex },
        { skinType: regex },
        { ingredients: regex },
        { description: regex }
      );
    }

    const keywordProducts = await Product.find({
      ...baseFilter,
      $or: keywordConditions,
      ...(terms.maxPrice
        ? { price: { $lte: terms.maxPrice } }
        : {}),
    })
      .sort({ rating: -1 })
      .limit(limit)
      .lean();

    for (const product of keywordProducts) {
      productsMap.set(product._id.toString(), product);
    }
  }

  let products = Array.from(productsMap.values());

  if (products.length < 3) {
    const fallbackProducts = await Product.find({
      ...baseFilter,
      ...(terms.maxPrice
        ? { price: { $lte: terms.maxPrice } }
        : {}),
    })
      .sort({ rating: -1, reviewCount: -1 })
      .limit(limit)
      .lean();

    for (const product of fallbackProducts) {
      productsMap.set(product._id.toString(), product);
    }

    products = Array.from(productsMap.values());
  }

  if (!products.length) {
    products = await Product.find(baseFilter)
      .sort({ rating: -1, reviewCount: -1 })
      .limit(limit)
      .lean();
  }

  return products.slice(0, limit);
}

function toClientProduct(product) {
  return {
    _id: product._id,
    name: product.name,
    brand: product.brand,
    price: product.price,
    originalPrice: product.originalPrice,
    discount: product.discount,
    rating: product.rating,
    reviewCount: product.reviewCount,
    image: product.image,
    category: product.category,
  };
}

function matchProductsFromReply(reply, products) {
  const matched = [];

  const lowerReply = String(reply || '').toLowerCase();

  for (const product of products) {
    const exactName = product.name
      .toLowerCase()
      .trim();

    if (
      lowerReply.includes(exactName) ||
      lowerReply.includes(product._id.toString().toLowerCase())
    ) {
      matched.push(product);
    }
  }

  if (!matched.length) {
    for (const product of products) {
      const nameWords = product.name
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length >= 4);

      const matchingWords = nameWords.filter((word) =>
        lowerReply.includes(word)
      );

      if (
        matchingWords.length >=
        Math.min(2, nameWords.length)
      ) {
        matched.push(product);
      }
    }
  }

  return matched.slice(0, 6);
}

function customerServiceFallback(message) {
  const lower = String(message || '').toLowerCase();

  // Payment
  if (
    lower.includes('payment') ||
    lower.includes('upi') ||
    lower.includes('card') ||
    lower.includes('net banking') ||
    lower.includes('phonepe') ||
    lower.includes('google pay')
  ) {
    return (
      'You can see the payment methods available for your order during checkout. ' +
      'Select your delivery address and continue to payment to view the options.'
    );
  }

  // Cash on delivery
  if (
    lower.includes('cash on delivery') ||
    lower.includes('cod')
  ) {
    return (
      'Cash on delivery availability depends on your delivery address and order. ' +
      'Select your address during checkout to see whether COD is available.'
    );
  }

  // Order tracking
  if (
    lower.includes('track my order') ||
    lower.includes('track order') ||
    lower.includes('where is my order') ||
    lower.includes('order status')
  ) {
    return (
      'You can track your order from Profile → Orders. ' +
      'Open your order to view its current status and details.'
    );
  }

  // Returns
  if (
    lower.includes('return') ||
    lower.includes('refund') ||
    lower.includes('exchange')
  ) {
    return (
      'For returns, refunds or exchanges, open Profile → Orders ' +
      'and check the options available for that order. Eligibility ' +
      'can vary by product and order status.'
    );
  }

  // Cancellation
  if (
    lower.includes('cancel order') ||
    lower.includes('cancel my order') ||
    lower.includes('cancel an order')
  ) {
    return (
      'Open Profile → Orders and check your order details for the ' +
      'cancellation option. Cancellation depends on order status.'
    );
  }

  // Delivery
  if (
    lower.includes('delivery') ||
    lower.includes('shipping') ||
    lower.includes('how long will it take')
  ) {
    return (
      'Delivery time depends on your address and order. ' +
      'The available delivery information is shown during checkout.'
    );
  }

  // Offers
  if (
    lower.includes('discount') ||
    lower.includes('coupon') ||
    lower.includes('promo') ||
    lower.includes('offer') ||
    lower.includes('sale')
  ) {
    return (
      'Check the offers shown in CampusAIAPP and apply any ' +
      'available coupon during checkout. Your final discount ' +
      'will be shown before payment.'
    );
  }

  return null;
}

function deterministicFallback(message, products) {
  const serviceAnswer = customerServiceFallback(message);

  if (serviceAnswer) {
    return serviceAnswer;
  }

  const lower = String(message || '').toLowerCase();

  let answer =
    "I'm CampusAI Beauty Assistant. ";

  if (
    lower.includes('vitamin c') ||
    lower.includes('vitamin-c')
  ) {
    answer +=
      'For a Vitamin C serum, apply a small amount to clean, dry skin after cleansing and before moisturizer. Use sunscreen during the day.';
  } else if (
    lower.includes('niacinamide')
  ) {
    answer +=
      'Niacinamide is commonly used after cleansing and before moisturizer. It can be useful for oil control, visible pores and uneven-looking skin.';
  } else if (
    lower.includes('sunscreen') ||
    lower.includes('spf')
  ) {
    answer +=
      'Apply sunscreen as the final morning skincare step. Use a generous, even layer and reapply during prolonged outdoor exposure.';
  } else if (
    lower.includes('acne') ||
    lower.includes('pimples')
  ) {
    answer +=
      'For acne-prone skin, keep the routine gentle and introduce active ingredients gradually. Persistent or severe acne should be assessed by a qualified dermatologist.';
  } else if (
    lower.includes('oily skin')
  ) {
    answer +=
      'For oily skin, lightweight gel moisturizers, niacinamide and non-greasy sunscreens are useful choices. Avoid unnecessarily heavy layers.';
  } else if (
    lower.includes('dry skin')
  ) {
    answer +=
      'For dry skin, focus on gentle cleansing, hydrating serums and barrier-support moisturizers containing ingredients such as glycerin, hyaluronic acid and ceramides.';
  } else if (
    lower.includes('sensitive skin')
  ) {
    answer +=
      'For sensitive skin, keep the routine simple and introduce one new product at a time. Gentle, soothing formulas are usually easier to tolerate.';
  } else if (
    lower.includes('dark spots') ||
    lower.includes('pigmentation')
  ) {
    answer +=
      'For uneven tone and dark spots, consistent sunscreen and gentle brightening ingredients can be useful. Avoid using too many strong actives at once.';
  } else if (
    lower.includes('hair fall') ||
    lower.includes('hair loss')
  ) {
    answer +=
      'For hair-fall concerns, focus on gentle scalp care and suitable hair products. Persistent or significant hair loss should be discussed with a qualified professional.';
  } else if (
    lower.includes('frizz') ||
    lower.includes('frizzy hair')
  ) {
    answer +=
      'For frizzy hair, try a smoothing conditioner, leave-in product or hair serum and reduce excessive heat styling.';
  } else if (
    lower.includes('makeup')
  ) {
    answer +=
      'For a simple everyday makeup routine, start with skincare, then use base makeup, eye/lip products and a setting step when needed.';
  } else if (
    lower.includes('gift')
  ) {
    answer +=
      'For a beauty gift, choose something versatile such as skincare, fragrance or makeup based on the recipient’s preferences and your budget.';
  } else if (
    lower.includes('compare')
  ) {
    answer +=
      'I can compare products by price, category, rating and the concerns they target. I will show matching catalog products below.';
  } else if (
    lower.includes('routine')
  ) {
    answer +=
      'A simple skincare routine can be cleanser → serum/treatment → moisturizer → sunscreen in the morning, and cleanser → treatment → moisturizer at night.';
  } else {
    answer +=
      'I can help you choose beauty products, build routines, compare products, find budget options and answer customer-service questions.';
  }

  return answer;
}

async function catalogFallback(message) {
  const products = await findRelevantProducts(
    message,
    8
  );

  let reply = deterministicFallback(
    message,
    products
  );

  if (products.length) {
    reply +=
      '\n\nHere are some products from the CampusAIAPP catalog that may match your request:';

    products.slice(0, 4).forEach((product, index) => {
      const benefit =
        product.benefits?.[0] ||
        product.description ||
        'Catalog product';

      reply +=
        `\n\n${index + 1}. ${product.name}` +
        ` — ₹${product.price}` +
        `\n${product.brand} • ${product.rating}⭐` +
        `\n${benefit}`;
    });
  } else {
    reply +=
      '\n\nI could not find a matching product in the current catalog.';
  }

  return {
    reply,
    products: products.map(toClientProduct),
    mode: 'catalog-fallback',
  };
}

async function generateGeminiReply(
  message,
  products,
  conversationHistory
) {
  if (
    !process.env.GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY.trim() === '' ||
    process.env.GEMINI_API_KEY ===
      'your_gemini_api_key_here'
  ) {
    return null;
  }

  const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY.trim()
  );

  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction: SYSTEM_PROMPT,
  });

  const history = Array.isArray(conversationHistory)
    ? conversationHistory
        .slice(-8)
        .map((item) => {
          const role =
            item.role === 'user'
              ? 'User'
              : 'Assistant';

          return `${role}: ${item.content}`;
        })
        .join('\n')
    : '';

  const catalogText = products.length
    ? products
        .map(
          (product, index) =>
            `${index + 1}. ` +
            `ID:${product._id} | ` +
            `Name:${product.name} | ` +
            `Brand:${product.brand} | ` +
            `Category:${product.category} | ` +
            `Price:₹${product.price} | ` +
            `Original Price:₹${product.originalPrice || product.price} | ` +
            `Discount:${product.discount || 0}% | ` +
            `Rating:${product.rating || 0}/5 | ` +
            `Skin Types:${(product.skinType || []).join(', ') || 'All'} | ` +
            `Concerns:${(product.concerns || []).join(', ') || 'General'} | ` +
            `Tags:${(product.tags || []).join(', ') || 'None'}`
        )
        .join('\n')
    : 'No products currently available.';

  const prompt = `
AVAILABLE PRODUCT CATALOG:
${catalogText}

${
  history
    ? `RECENT CONVERSATION:
${history}

`
    : ''
}
CURRENT CUSTOMER QUESTION:
${message}

Answer the customer directly.
If recommending products, use only exact catalog products.
Do not invent catalog data.
`;

  const result =
    await model.generateContent(prompt);

  const reply = result.response
    .text()
    ?.trim();

  if (!reply) {
    throw new Error(
      'Gemini returned an empty response.'
    );
  }

  return reply;
}

exports.chat = async (
  message,
  conversationHistory = []
) => {
  try {
    if (!message || !String(message).trim()) {
      return {
        reply:
          'Please type a question and I will help you.',
        products: [],
        mode: 'validation',
      };
    }

    const products =
      await findRelevantProducts(message, 12);

    try {
      const geminiReply =
        await generateGeminiReply(
          message,
          products,
          conversationHistory
        );

      if (geminiReply) {
        const matchedProducts =
          matchProductsFromReply(
            geminiReply,
            products
          );

        return {
          reply: geminiReply,
          products:
            matchedProducts.length > 0
              ? matchedProducts.map(
                  toClientProduct
                )
              : products
                  .slice(0, 4)
                  .map(toClientProduct),
          mode: 'gemini',
        };
      }
    } catch (geminiError) {
      console.error(
        'Gemini error, using catalog fallback:',
        geminiError.message
      );
    }

    return await catalogFallback(
      message
    );
  } catch (error) {
    console.error(
      'AI service error:',
      error
    );

    return {
      reply:
        'CampusAI is temporarily unable to answer right now. Please try again in a moment.',
      products: [],
      mode: 'error',
    };
  }
};