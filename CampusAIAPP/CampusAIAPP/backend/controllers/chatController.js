const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');

exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const sanitized = message.trim().slice(0, 2000);
    const result = await aiService.chat(sanitized, conversationHistory);

    if (req.user) {
      try {
        let conv = await Conversation.findOne({ user: req.user._id }).sort({ updatedAt: -1 });
        if (!conv) conv = new Conversation({ user: req.user._id, messages: [] });
        conv.messages.push({ role: 'user', content: sanitized });
        conv.messages.push({ role: 'assistant', content: result.reply, productIds: (result.products || []).map((p) => p._id) });
        if (conv.messages.length > 40) conv.messages = conv.messages.slice(-40);
        await conv.save();
      } catch (e) {
        console.error('Conversation save error:', e.message);
      }
    }

    res.json({
      reply: result.reply,
      products: result.products || [],
      mode: result.mode || 'catalog-fallback',
      aiAvailable: result.mode === 'gemini',
    });
  } catch (error) {
    console.error('Chat controller error:', error);
    res.status(200).json({
      reply: 'I am still here. The catalog assistant could not complete that request. Please try a product, budget, skincare or makeup question.',
      products: [],
      mode: 'error-fallback',
      aiAvailable: false,
    });
  }
};
