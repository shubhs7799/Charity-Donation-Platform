const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getCharities, approveCharity, rejectCharity, getUsers } = require('../controllers/adminController');
const { getAdminAnalytics, getDonationsByCharity } = require('../controllers/analyticsController');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(requireAuth, requireRole('admin'));

// Analytics routes
router.get('/analytics', getAdminAnalytics);
router.get('/analytics/donations-by-charity', getDonationsByCharity);

// Charity management routes
router.get('/charities', getCharities);
router.patch('/charities/:id/approve', approveCharity);
router.patch('/charities/:id/reject', rejectCharity);

// User management routes
router.get('/users', getUsers);

module.exports = router;
