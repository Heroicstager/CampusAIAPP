const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    // Basic validation
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters.',
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile?.trim() || '';

    // Check duplicate email
    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered. Please login instead.',
      });
    }

    // Create user
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      mobile: cleanMobile,
    });

    // Generate login token
    const token = generateToken(user._id);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      },
    });
  } catch (error) {
    console.error('REGISTER ERROR:', error);

    // Duplicate key error
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered. Please login instead.',
      });
    }

    // Mongoose validation error
    if (error?.name === 'ValidationError') {
      const firstError = Object.values(error.errors || {})[0];

      return res.status(400).json({
        message:
          firstError?.message ||
          'Please check your registration details.',
      });
    }

    return res.status(500).json({
      message: 'Registration failed. Please try again.',
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const passwordCorrect = await user.comparePassword(password);

    if (!passwordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);

    return res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      },
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);

    return res.status(500).json({
      message: 'Login failed. Please try again.',
    });
  }
};

// PROFILE
exports.getProfile = async (req, res) => {
  try {
    return res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      mobile: req.user.mobile,
      addresses: req.user.addresses || [],
    });
  } catch (error) {
    console.error('PROFILE ERROR:', error);

    return res.status(500).json({
      message: 'Failed to fetch profile.',
    });
  }
};