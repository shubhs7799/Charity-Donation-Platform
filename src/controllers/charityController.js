const { User, CharityProfile, Donation } = require('../models');
const { Op } = require('sequelize');

// Get charity's own profile
const getMyProfile = async (req, res) => {
  try {
    const charityProfile = await CharityProfile.findOne({
      where: { userId: req.user.id },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    if (!charityProfile) {
      return res.status(404).json({ error: 'Charity profile not found' });
    }

    res.json(charityProfile);
  } catch (error) {
    console.error('Get charity profile error:', error);
    res.status(500).json({ error: 'Failed to fetch charity profile' });
  }
};

// Update charity profile
const updateMyProfile = async (req, res) => {
  try {
    const { orgName, mission, location, goalAmount, projects, category } = req.body;

    const charityProfile = await CharityProfile.findOne({
      where: { userId: req.user.id }
    });

    if (!charityProfile) {
      return res.status(404).json({ error: 'Charity profile not found' });
    }

    // Update fields
    if (orgName) charityProfile.orgName = orgName;
    if (mission !== undefined) charityProfile.mission = mission;
    if (location !== undefined) charityProfile.location = location;
    if (goalAmount !== undefined) charityProfile.goalAmount = goalAmount;
    if (projects !== undefined) charityProfile.projects = projects;
    if (category !== undefined) charityProfile.category = category;

    await charityProfile.save();

    console.log(`📝 Charity profile updated: ${charityProfile.orgName}`);
    res.json({ message: 'Profile updated successfully', charity: charityProfile });
  } catch (error) {
    console.error('Update charity profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Update impact report
const updateImpactReport = async (req, res) => {
  try {
    const { impactReport } = req.body;

    const charityProfile = await CharityProfile.findOne({
      where: { userId: req.user.id }
    });

    if (!charityProfile) {
      return res.status(404).json({ error: 'Charity profile not found' });
    }

    charityProfile.impactReport = impactReport;
    await charityProfile.save();

    console.log(`📊 Impact report updated: ${charityProfile.orgName}`);
    res.json({ message: 'Impact report updated successfully', charity: charityProfile });
  } catch (error) {
    console.error('Update impact report error:', error);
    res.status(500).json({ error: 'Failed to update impact report' });
  }
};

// Get all approved charities with enhanced search and pagination
const getApprovedCharities = async (req, res) => {
  try {
    console.log('📋 Getting approved charities...');
    
    const { 
      location, 
      name, 
      category, 
      goalReached, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const whereClause = { status: 'approved' };
    
    // Add filters if provided
    if (location) {
      whereClause.location = { [Op.iLike]: `%${location}%` };
    }
    if (name) {
      whereClause.orgName = { [Op.iLike]: `%${name}%` };
    }
    if (category && category !== 'all') {
      whereClause.category = category;
    }

    console.log('🔍 Where clause:', whereClause);

    // Get basic charities first
    const charities = await CharityProfile.findAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    console.log(`✅ Found ${charities.length} charities`);

    // For each charity, get donation totals
    const charitiesWithTotals = await Promise.all(
      charities.map(async (charity) => {
        try {
          const donations = await Donation.findAll({
            where: { 
              charityId: charity.id,
              status: 'completed'  // Use 'status' instead of 'paymentStatus'
            }
          });

          const totalRaised = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
          const donationCount = donations.length;

          return {
            ...charity.toJSON(),
            totalRaised: totalRaised.toFixed(2),
            donationCount
          };
        } catch (error) {
          console.error(`Error getting donations for charity ${charity.id}:`, error);
          return {
            ...charity.toJSON(),
            totalRaised: '0.00',
            donationCount: 0
          };
        }
      })
    );

    // Filter by goal reached if specified
    let filteredCharities = charitiesWithTotals;
    if (goalReached !== undefined) {
      const goalReachedBool = goalReached === 'true';
      filteredCharities = charitiesWithTotals.filter(charity => {
        const hasReachedGoal = charity.goalAmount && 
          parseFloat(charity.totalRaised) >= parseFloat(charity.goalAmount);
        return goalReachedBool ? hasReachedGoal : !hasReachedGoal;
      });
    }

    // Get total count for pagination
    const totalCount = await CharityProfile.count({ where: whereClause });
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      charities: filteredCharities,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: totalCount,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get approved charities error:', error);
    res.status(500).json({ error: 'Failed to fetch charities', details: error.message });
  }
};

// Get single charity by ID (public endpoint)
const getCharityById = async (req, res) => {
  try {
    const { id } = req.params;

    const charity = await CharityProfile.findOne({
      where: { id, status: 'approved' },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }

    // Get donation totals
    const donations = await Donation.findAll({
      where: { 
        charityId: charity.id,
        paymentStatus: 'completed'
      }
    });

    const totalRaised = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
    const donationCount = donations.length;

    const charityWithTotals = {
      ...charity.toJSON(),
      totalRaised: totalRaised.toFixed(2),
      donationCount
    };

    res.json(charityWithTotals);
  } catch (error) {
    console.error('Get charity by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch charity' });
  }
};

// Get charity's impact report (public endpoint)
const getCharityImpact = async (req, res) => {
  try {
    const { id } = req.params;

    const charity = await CharityProfile.findOne({
      where: { id, status: 'approved' },
      attributes: ['id', 'orgName', 'impactReport', 'updatedAt']
    });

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }

    res.json({
      id: charity.id,
      orgName: charity.orgName,
      impactReport: charity.impactReport,
      lastUpdated: charity.updatedAt
    });
  } catch (error) {
    console.error('Get charity impact error:', error);
    res.status(500).json({ error: 'Failed to fetch impact report' });
  }
};

// Get charity categories (helper endpoint)
const getCharityCategories = async (req, res) => {
  try {
    const categories = [
      { value: 'education', label: 'Education' },
      { value: 'health', label: 'Health & Medical' },
      { value: 'environment', label: 'Environment' },
      { value: 'animals', label: 'Animal Welfare' },
      { value: 'poverty', label: 'Poverty & Hunger' },
      { value: 'disaster-relief', label: 'Disaster Relief' },
      { value: 'human-rights', label: 'Human Rights' },
      { value: 'arts-culture', label: 'Arts & Culture' },
      { value: 'other', label: 'Other' }
    ];

    res.json(categories);
  } catch (error) {
    console.error('Get charity categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  updateImpactReport,
  getApprovedCharities,
  getCharityById,
  getCharityImpact,
  getCharityCategories
};
