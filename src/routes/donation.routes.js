const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { 
  createPaymentOrder, 
  confirmPayment, 
  getUserDonations, 
  getCharityDonations,
  handleRazorpayWebhook 
} = require('../controllers/donationController');
const { getDonorAnalytics } = require('../controllers/analyticsController');

const router = express.Router();

// Public webhook endpoint (no auth required)
router.post('/webhook/razorpay', express.raw({ type: 'application/json' }), handleRazorpayWebhook);

// Protected donation endpoints
router.post('/create-order', requireAuth, requireRole('user'), createPaymentOrder);
router.post('/confirm', requireAuth, requireRole('user'), confirmPayment);
router.get('/me', requireAuth, requireRole('user'), getUserDonations);
router.get('/me/summary', requireAuth, requireRole('user'), getDonorAnalytics);

// Charity donation endpoints
router.get('/charity/me', requireAuth, requireRole('charity'), getCharityDonations);

module.exports = router;
