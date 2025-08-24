const { User, CharityProfile, Donation } = require('../models');
const { Op } = require('sequelize');

// Admin Analytics
const getAdminAnalytics = async (req, res) => {
  try {
    console.log('📊 Getting admin analytics...');
    
    // Get basic counts with error handling
    let totalUsers = 0;
    let totalCharities = 0;
    let totalDonations = 0;
    let donationSum = 0;

    try {
      totalUsers = await User.count();
      console.log('✅ Total users:', totalUsers);
    } catch (error) {
      console.error('❌ Error counting users:', error.message);
    }

    try {
      totalCharities = await CharityProfile.count();
      console.log('✅ Total charities:', totalCharities);
    } catch (error) {
      console.error('❌ Error counting charities:', error.message);
    }

    try {
      totalDonations = await Donation.count({ where: { status: 'completed' } });
      console.log('✅ Total donations:', totalDonations);
    } catch (error) {
      console.error('❌ Error counting donations:', error.message);
    }

    try {
      const sum = await Donation.sum('amount', { where: { status: 'completed' } });
      donationSum = sum || 0;
      console.log('✅ Total donation amount:', donationSum);
    } catch (error) {
      console.error('❌ Error summing donations:', error.message);
    }
    
    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    let recentDonations = 0;
    let recentUsers = 0;

    try {
      recentDonations = await Donation.count({
        where: {
          status: 'completed',
          createdAt: { [Op.gte]: thirtyDaysAgo }
        }
      });
    } catch (error) {
      console.error('❌ Error counting recent donations:', error.message);
    }
    
    try {
      recentUsers = await User.count({
        where: {
          createdAt: { [Op.gte]: thirtyDaysAgo }
        }
      });
    } catch (error) {
      console.error('❌ Error counting recent users:', error.message);
    }

    // Get charity status counts
    let pendingCharities = 0;
    let approvedCharities = 0;
    let rejectedCharities = 0;

    try {
      pendingCharities = await CharityProfile.count({ where: { status: 'pending' } });
      approvedCharities = await CharityProfile.count({ where: { status: 'approved' } });
      rejectedCharities = await CharityProfile.count({ where: { status: 'rejected' } });
    } catch (error) {
      console.error('❌ Error counting charity statuses:', error.message);
    }

    const result = {
      overview: {
        totalUsers,
        totalCharities,
        totalDonations,
        totalAmount: parseFloat(donationSum).toFixed(2),
        recentDonations,
        recentUsers
      },
      charitiesByStatus: [
        { status: 'pending', count: pendingCharities },
        { status: 'approved', count: approvedCharities },
        { status: 'rejected', count: rejectedCharities }
      ]
    };

    console.log('✅ Analytics result:', result);
    res.json(result);
  } catch (error) {
    console.error('❌ Admin analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
  }
};

// Donations by charity (Admin)
const getDonationsByCharity = async (req, res) => {
  try {
    const charities = await CharityProfile.findAll({
      include: [{
        model: Donation,
        as: 'donations',
        where: { status: 'completed' },
        required: false
      }]
    });

    const result = charities.map(charity => {
      const donations = charity.donations || [];
      const totalAmount = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
      
      return {
        charityId: charity.id,
        orgName: charity.orgName,
        status: charity.status,
        donationCount: donations.length,
        totalAmount: totalAmount.toFixed(2)
      };
    }).filter(item => item.donationCount > 0)
      .sort((a, b) => parseFloat(b.totalAmount) - parseFloat(a.totalAmount));

    res.json(result);
  } catch (error) {
    console.error('Donations by charity error:', error);
    res.status(500).json({ error: 'Failed to fetch donations by charity' });
  }
};

// Charity Analytics
const getCharityAnalytics = async (req, res) => {
  try {
    // Find user's charity profile
    const charityProfile = await CharityProfile.findOne({
      where: { userId: req.user.id }
    });

    if (!charityProfile) {
      return res.status(404).json({ error: 'Charity profile not found' });
    }

    // Get donations for this charity
    const donations = await Donation.findAll({
      where: { 
        charityId: charityProfile.id,
        status: 'completed'
      }
    });

    const totalDonations = donations.length;
    const totalAmount = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
    
    // Get unique donors
    const uniqueDonorIds = [...new Set(donations.map(d => d.donorId))];
    const uniqueDonors = uniqueDonorIds.length;

    // Calculate goal progress
    const goalProgress = charityProfile.goalAmount ? 
      ((totalAmount / charityProfile.goalAmount) * 100).toFixed(1) : null;

    // Get donations by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentDonations = donations.filter(d => new Date(d.createdAt) >= sixMonthsAgo);
    
    // Group by month
    const donationsByMonth = {};
    recentDonations.forEach(donation => {
      const month = new Date(donation.createdAt).toISOString().substring(0, 7); // YYYY-MM
      if (!donationsByMonth[month]) {
        donationsByMonth[month] = { count: 0, total: 0 };
      }
      donationsByMonth[month].count++;
      donationsByMonth[month].total += parseFloat(donation.amount);
    });

    const donationsOverTime = Object.keys(donationsByMonth).map(month => ({
      month,
      count: donationsByMonth[month].count,
      total: donationsByMonth[month].total.toFixed(2)
    })).sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      overview: {
        totalDonations,
        totalAmount: totalAmount.toFixed(2),
        uniqueDonors,
        goalAmount: charityProfile.goalAmount,
        goalProgress,
        status: charityProfile.status
      },
      donationsOverTime
    });
  } catch (error) {
    console.error('Charity analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch charity analytics' });
  }
};

// Donor Analytics
const getDonorAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's donations
    const donations = await Donation.findAll({
      where: { 
        donorId: userId,  // Using correct column name
        status: 'completed'
      },
      include: [{
        model: CharityProfile,
        as: 'charity',
        attributes: ['orgName']
      }]
    });

    const totalDonations = donations.length;
    const totalAmount = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
    
    // Get unique charities
    const uniqueCharityIds = [...new Set(donations.map(d => d.charityId))];
    const uniqueCharities = uniqueCharityIds.length;

    // Get top charities donated to
    const charityTotals = {};
    donations.forEach(donation => {
      const charityId = donation.charityId;
      const charityName = donation.charity.orgName;
      
      if (!charityTotals[charityId]) {
        charityTotals[charityId] = {
          charityName,
          donationCount: 0,
          totalAmount: 0
        };
      }
      charityTotals[charityId].donationCount++;
      charityTotals[charityId].totalAmount += parseFloat(donation.amount);
    });

    const topCharities = Object.values(charityTotals)
      .map(charity => ({
        ...charity,
        totalAmount: charity.totalAmount.toFixed(2)
      }))
      .sort((a, b) => parseFloat(b.totalAmount) - parseFloat(a.totalAmount))
      .slice(0, 5);

    // Get donations by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentDonations = donations.filter(d => new Date(d.createdAt) >= sixMonthsAgo);
    
    // Group by month
    const donationsByMonth = {};
    recentDonations.forEach(donation => {
      const month = new Date(donation.createdAt).toISOString().substring(0, 7); // YYYY-MM
      if (!donationsByMonth[month]) {
        donationsByMonth[month] = { count: 0, total: 0 };
      }
      donationsByMonth[month].count++;
      donationsByMonth[month].total += parseFloat(donation.amount);
    });

    const donationsOverTime = Object.keys(donationsByMonth).map(month => ({
      month,
      count: donationsByMonth[month].count,
      total: donationsByMonth[month].total.toFixed(2)
    })).sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      overview: {
        totalDonations,
        totalAmount: totalAmount.toFixed(2),
        uniqueCharities
      },
      topCharities,
      donationsOverTime
    });
  } catch (error) {
    console.error('Donor analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch donor analytics' });
  }
};

module.exports = {
  getAdminAnalytics,
  getDonationsByCharity,
  getCharityAnalytics,
  getDonorAnalytics
};
