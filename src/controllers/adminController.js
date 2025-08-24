const { User, CharityProfile } = require('../models');
const emailService = require('../services/emailService');

// Get all charities for admin management
const getCharities = async (req, res) => {
  try {
    const charities = await CharityProfile.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(charities);
  } catch (error) {
    console.error('Get charities error:', error);
    res.status(500).json({ error: 'Failed to fetch charities' });
  }
};

// Approve charity
const approveCharity = async (req, res) => {
  try {
    const { id } = req.params;
    
    const charity = await CharityProfile.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }

    charity.status = 'approved';
    await charity.save();

    // Send approval email
    try {
      await emailService.sendCharityApprovalEmail(
        charity.user.email,
        charity.user.name,
        charity.orgName
      );
    } catch (emailError) {
      console.error('Approval email failed:', emailError);
      // Don't fail the approval if email fails
    }

    console.log(`✅ Charity approved: ${charity.orgName}`);
    res.json({ message: 'Charity approved successfully', charity });
  } catch (error) {
    console.error('Approve charity error:', error);
    res.status(500).json({ error: 'Failed to approve charity' });
  }
};

// Reject charity
const rejectCharity = async (req, res) => {
  try {
    const { id } = req.params;
    
    const charity = await CharityProfile.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }

    charity.status = 'rejected';
    await charity.save();

    // Send rejection email
    try {
      await emailService.sendCharityRejectionEmail(
        charity.user.email,
        charity.user.name,
        charity.orgName
      );
    } catch (emailError) {
      console.error('Rejection email failed:', emailError);
      // Don't fail the rejection if email fails
    }

    console.log(`❌ Charity rejected: ${charity.orgName}`);
    res.json({ message: 'Charity rejected', charity });
  } catch (error) {
    console.error('Reject charity error:', error);
    res.status(500).json({ error: 'Failed to reject charity' });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

module.exports = {
  getCharities,
  approveCharity,
  rejectCharity,
  getUsers
};
