const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { sequelize } = require('./models');
const { bootstrapAdmin } = require('./utils/bootstrap');
const { getReceipt } = require('./controllers/receiptController');
const { requireAuth } = require('./middleware/auth');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(cors());
app.use(morgan('dev'));

// Body parsing middleware (with raw for webhooks)
app.use('/api/donations/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/charities', require('./routes/charity.routes'));
app.use('/api/user', require('./routes/user.routes'));
app.use('/api/donations', require('./routes/donation.routes'));

// Receipt endpoint
app.get('/receipts/:id', requireAuth, getReceipt);

// Stripe public key endpoint
app.get('/api/config/stripe', (req, res) => {
  res.json({
    publicKey: process.env.STRIPE_PUBLIC_KEY || 'pk_test_mock_key'
  });
});

// Root route - redirect to login
app.get('/', (req, res) => {
  res.redirect('/pages/login.html');
});

// Test DB connection and start server
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    
    // Bootstrap admin user
    await bootstrapAdmin();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`\n📝 Test these URLs in your browser:`);
      console.log(`   🏠 Home: http://localhost:${PORT}/`);
      console.log(`   🔑 Login: http://localhost:${PORT}/pages/login.html`);
      console.log(`   📝 Signup: http://localhost:${PORT}/pages/signup.html`);
      console.log(`   ❤️  Health: http://localhost:${PORT}/health`);
      console.log(`\n🔑 Admin Login Credentials:`);
      console.log(`   📧 Email: admin@example.com`);
      console.log(`   🔒 Password: Admin@12345`);
      console.log(`\n💳 v3 Features (Mock Mode - No Stripe/SendGrid keys):`);
      console.log(`   💰 Mock payments (will work without Stripe)`);
      console.log(`   📧 Console email logs (will work without SendGrid)`);
      console.log(`   📄 PDF/HTML receipt generation`);
      console.log(`   📊 Enhanced dashboards with real data`);
      console.log(`\n🎯 How to test v3:`);
      console.log(`   1. Login as admin and approve charities`);
      console.log(`   2. Login as donor and make test donations`);
      console.log(`   3. Check email notifications (console logs)`);
      console.log(`   4. Download receipts from donation history`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
}

startServer();
