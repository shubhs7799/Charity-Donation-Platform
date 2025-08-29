const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { sequelize } = require('./models');
const { bootstrapAdmin } = require('./utils/bootstrap');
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
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/charities', require('./routes/charityRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/donations', require('./routes/donationRoutes'));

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
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
}

startServer();
