const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { sequelize } = require('./models');
const { bootstrapAdmin } = require('./utils/bootstrap');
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

// Razorpay public key endpoint
app.get('/api/config/razorpay', (req, res) => {
  res.json({
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key'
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
      console.log(`   🎭 Mock Payment Demo: http://localhost:${PORT}/pages/mock-payment-demo.html`);
      console.log(`   ❤️  Health: http://localhost:${PORT}/health`);
      console.log(`\n🔑 Admin Login Credentials:`);
      console.log(`   📧 Email: admin@example.com`);
      console.log(`   🔒 Password: Admin@12345`);
      
      // Check if running in mock mode
      const isMockMode = process.env.RAZORPAY_KEY_ID === 'rzp_test_mock_key_for_development';
      
      if (isMockMode) {
        console.log(`\n🎭 MOCK PAYMENT MODE ACTIVE:`);
        console.log(`   💳 No real Razorpay credentials detected`);
        console.log(`   🧪 All payments will be simulated`);
        console.log(`   📧 Email notifications via console logs`);
        console.log(`   ✅ Perfect for testing and development`);
        console.log(`\n🎯 How to test:`);
        console.log(`   1. Visit mock payment demo page above`);
        console.log(`   2. Login as admin and approve charities`);
        console.log(`   3. Login as donor and make test donations`);
        console.log(`   4. Check console for email logs`);
        console.log(`   5. View donation history and analytics`);
      } else {
        console.log(`\n💳 v4 Features (Live Razorpay Mode):`);
        console.log(`   💰 Real Razorpay payment integration`);
        console.log(`   📧 Console email logs (configure SendGrid for production)`);
        console.log(`   📊 Enhanced dashboards with analytics`);
      }
    });
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
}

startServer();
