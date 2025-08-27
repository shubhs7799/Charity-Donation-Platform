const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { 
  createPaymentOrder,
  getPaymentStatus,
  verifyPayment,
  handleCashfreeWebhook,
  getUserDonations, 
  getCharityDonations,
  getDonationSummary
} = require('../controllers/donationController');

const router = express.Router();

// Public webhook endpoint (no auth required)
router.post('/webhook/cashfree', express.raw({ type: 'application/json' }), handleCashfreeWebhook);

// Public payment status endpoint (for redirects)
router.get('/status/:orderId', getPaymentStatus);

// Protected donation endpoints
router.post('/create-order', requireAuth, requireRole('user'), createPaymentOrder);
router.post('/verify', requireAuth, requireRole('user'), verifyPayment);
router.get('/me', requireAuth, requireRole('user'), getUserDonations);
router.get('/me/summary', requireAuth, requireRole('user'), getDonationSummary);

// Charity donation endpoints
router.get('/charity/me', requireAuth, requireRole('charity'), getCharityDonations);

module.exports = router;
