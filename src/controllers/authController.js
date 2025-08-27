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
    const { name, email, password, role, phone, address, orgName, mission, location, goalAmount } = req.body;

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
      role,
      phone: phone || null,
      address: address || null
    });

    // Create charity profile if role is charity
    if (role === 'charity') {
      if (!orgName) {
        return res.status(400).json({ error: 'Organization name is required for charity accounts' });
      }

      // Validate goalAmount if provided
      if (goalAmount !== null && goalAmount !== undefined) {
        const numericGoalAmount = parseFloat(goalAmount);
        if (isNaN(numericGoalAmount) || numericGoalAmount < 0) {
          return res.status(400).json({ error: 'Goal amount must be a positive number' });
        }
        if (numericGoalAmount > 999999999999.99) {
          return res.status(400).json({ error: 'Goal amount cannot exceed $999,999,999,999.99' });
        }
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
    // Get user with full details
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['passwordHash'] },
      include: [{
        model: CharityProfile,
        as: 'charityProfile',
        required: false
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      createdAt: user.createdAt
    };

    // Include charity profile if user is charity
    if (user.role === 'charity' && user.charityProfile) {
      userData.charityProfile = {
        id: user.charityProfile.id,
        orgName: user.charityProfile.orgName,
        mission: user.charityProfile.mission,
        location: user.charityProfile.location,
        goalAmount: user.charityProfile.goalAmount,
        status: user.charityProfile.status
      };
    }

    res.json({ user: userData });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update personal information
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, password } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters long' });
    }

    // Validate password if provided
    if (password && password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Find and update user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update data
    const updateData = {
      name: name.trim(),
      phone: phone ? phone.trim() : null,
      address: address ? address.trim() : null
    };

    // Hash password if provided
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    // Update user information
    await user.update(updateData);

    // Return updated user data (excluding password)
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: userData
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await user.update({ passwordHash: newPasswordHash });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login, me, updateProfile, changePassword };
