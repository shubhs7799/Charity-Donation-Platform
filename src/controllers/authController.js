const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, CharityProfile } = require('../models');
const emailService = require('../services/emailService');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const signup = async (req, res) => {
  try {
    const { name, email, password, role, orgName, mission, location, goalAmount } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    // Validate role (prevent admin creation)
    if (!['charity', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Role must be either charity or user' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate password length
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role
    });

    // Create charity profile if role is charity
    if (role === 'charity') {
      if (!orgName) {
        return res.status(400).json({ error: 'Organization name is required for charity accounts' });
      }

      await CharityProfile.create({
        userId: user.id,
        orgName,
        mission: mission || null,
        location: location || null,
        goalAmount: goalAmount || null,
        status: 'pending' // New charities start as pending
      });
    }

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(user.email, user.name, user.role);
    } catch (emailError) {
      console.error('Welcome email failed:', emailError);
      // Don't fail signup if email fails
    }

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.status(201).json({
      token,
      user: userData
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ 
      where: { email: email.toLowerCase() },
      include: [{
        model: CharityProfile,
        as: 'charityProfile',
        required: false
      }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.json({
      token,
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const me = async (req, res) => {
  try {
    const userData = {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    };

    // Include charity profile if user is charity
    if (req.user.role === 'charity' && req.user.charityProfile) {
      userData.charityProfile = {
        id: req.user.charityProfile.id,
        orgName: req.user.charityProfile.orgName,
        mission: req.user.charityProfile.mission,
        location: req.user.charityProfile.location,
        goalAmount: req.user.charityProfile.goalAmount,
        status: req.user.charityProfile.status
      };
    }

    res.json({ user: userData });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login, me };
