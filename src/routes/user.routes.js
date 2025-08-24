const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All user routes require authentication and user role
router.use(requireAuth, requireRole('user'));

// Placeholder user routes
router.get('/dashboard', (req, res) => {
  res.json({ ok: true, message: 'User dashboard placeholder' });
});

router.get('/donations', (req, res) => {
  res.json({ ok: true, message: 'User donations placeholder' });
});

module.exports = router;
