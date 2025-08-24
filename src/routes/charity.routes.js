const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { 
  getMyProfile, 
  updateMyProfile, 
  updateImpactReport,
  getApprovedCharities,
  getCharityById,
  getCharityImpact,
  getCharityCategories
} = require('../controllers/charityController');
const { getCharityAnalytics } = require('../controllers/analyticsController');

const router = express.Router();

// Public charity endpoints (no auth required)
router.get('/', getApprovedCharities);
router.get('/categories', getCharityCategories);
router.get('/:id', getCharityById);
router.get('/:id/impact', getCharityImpact);

// Protected charity endpoints (charity role required)
router.get('/me/profile', requireAuth, requireRole('charity'), getMyProfile);
router.put('/me/profile', requireAuth, requireRole('charity'), updateMyProfile);
router.put('/me/impact', requireAuth, requireRole('charity'), updateImpactReport);
router.get('/me/analytics', requireAuth, requireRole('charity'), getCharityAnalytics);

module.exports = router;
