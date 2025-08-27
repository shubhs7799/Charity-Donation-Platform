const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { sequelize } = require('./models');
const { bootstrapAdmin } = require('./utils/bootstrap');
const { requireAuth } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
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

// Cashfree config endpoint
app.get('/api/config/cashfree', (req, res) => {
  res.json({
    appId: process.env.CASHFREE_APP_ID || 'TEST_APP_ID',
    environment: process.env.NODE_ENV === 'production' ? 'PRODUCTION' : 'SANDBOX'
  });
});

// Root route - redirect to login
app.get('/', (req, res) => {
  res.redirect('/pages/login.html');
});

// Error handling middleware (must be last)
app.use(errorHandler);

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
      
      // Check if running with Cashfree
      const hasCashfree = process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY;
      
      if (hasCashfree) {
        console.log(`\n💳 CASHFREE PAYMENT GATEWAY:`);
        console.log(`   ✅ Cashfree credentials detected`);
        console.log(`   🏦 Environment: ${process.env.NODE_ENV === 'production' ? 'PRODUCTION' : 'SANDBOX'}`);
        console.log(`   💰 Real payment processing enabled`);
        console.log(`   📧 Email notifications via console logs`);
      } else {
        console.log(`\n🎭 MOCK PAYMENT MODE:`);
        console.log(`   ⚠️  No Cashfree credentials found`);
        console.log(`   🧪 All payments will be simulated`);
        console.log(`   📧 Email notifications via console logs`);
      }
      
      console.log(`\n🎯 How to test:`);
      console.log(`   1. Login as admin and approve charities`);
      console.log(`   2. Login as donor and make donations`);
      console.log(`   3. ${hasCashfree ? 'Complete payment via Cashfree' : 'Payments will be auto-completed (mock mode)'}`);
      console.log(`   4. Check console for email logs`);
      console.log(`   5. View donation history and analytics`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
}

startServer();
