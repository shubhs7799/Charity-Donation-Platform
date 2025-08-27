# 🚀 Charity Donation Platform - Complete Project Walkthrough

## 📋 Project Overview

The **Charity Donation Platform** is a full-stack web application that connects donors with charitable organizations. It provides a secure, user-friendly platform for making donations, managing charity profiles, and tracking donation analytics.

### 🎯 Project Purpose
- **For Donors:** Easy and secure way to discover and donate to verified charities
- **For Charities:** Platform to showcase their work, receive donations, and track impact
- **For Admins:** Tools to manage the platform, approve charities, and monitor activities

### 🌟 Key Features
- ✅ **User Authentication & Authorization** - JWT-based with role management
- ✅ **Charity Management** - Registration, approval workflow, profile management
- ✅ **Secure Payment Processing** - Cashfree Payment Gateway integration
- ✅ **Real-time Analytics** - Comprehensive dashboards and reporting
- ✅ **Email Notifications** - Automated emails for key actions
- ✅ **Responsive Design** - Works on desktop and mobile devices
- ✅ **Database Transactions** - ACID compliance for financial operations

## 🏗️ Technical Architecture

### Technology Stack

#### Backend Technologies
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | Latest | Runtime environment |
| **Express.js** | ^5.1.0 | Web framework |
| **PostgreSQL** | ^8.16.3 | Primary database |
| **Sequelize** | ^6.37.7 | ORM for database operations |

#### Authentication & Security
| Library | Version | Purpose |
|---------|---------|---------|
| **jsonwebtoken** | ^9.0.2 | JWT token generation/validation |
| **bcrypt** | ^6.0.0 | Password hashing |
| **cors** | ^2.8.5 | Cross-origin resource sharing |
| **helmet** | ^8.1.0 | Security headers |

#### Payment & External Services
| Service | Version | Purpose |
|---------|---------|---------|
| **cashfree-pg-sdk-nodejs** | ^2.0.2 | Payment gateway integration |
| **@sendgrid/mail** | ^8.1.5 | Email service |
| **axios** | ^1.11.0 | HTTP client for API calls |

#### Development & Utilities
| Tool | Version | Purpose |
|------|---------|---------|
| **nodemon** | ^3.1.10 | Development server |
| **sequelize-cli** | ^6.6.3 | Database migrations |
| **morgan** | ^1.10.1 | HTTP request logging |
| **dotenv** | ^17.2.1 | Environment variables |

#### Frontend Technologies
| Technology | Purpose |
|------------|---------|
| **Vanilla JavaScript** | Client-side functionality |
| **HTML5** | Markup structure |
| **CSS3** | Styling and responsive design |
| **Fetch API** | AJAX requests to backend |

### 🏛️ Architecture Pattern

The project follows the **MVC (Model-View-Controller)** architecture pattern:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│      VIEW       │    │   CONTROLLER    │    │      MODEL      │
│   (Frontend)    │◄──►│  (Business      │◄──►│   (Database)    │
│                 │    │   Logic)        │    │                 │
│ • HTML Pages    │    │ • Route         │    │ • User          │
│ • CSS Styles    │    │   Handlers      │    │ • Charity       │
│ • JavaScript    │    │ • Validation    │    │ • Donation      │
│ • User Interface│    │ • Processing    │    │ • Payment       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 Project Structure

```
Charity-Donation-Platform/
├── 📄 Configuration Files
│   ├── package.json                 # Dependencies and scripts
│   ├── .env.example                 # Environment variables template
│   └── README.md                    # Project documentation
│
├── 📚 Documentation
│   ├── API_ROUTES.md               # Complete API documentation
│   ├── DATABASE_DESIGN.md          # Database schema and relationships
│   ├── DATABASE_TRANSACTIONS.md    # Transaction implementation details
│   ├── EXPRESS_MIDDLEWARES.md      # Middleware documentation
│   ├── MVC_ARCHITECTURE.md         # Architecture explanation
│   ├── REQUEST_RESPONSE_CYCLE.md   # Request flow documentation
│   └── PROJECT_WALKTHROUGH.md      # This file
│
├── 🎨 Frontend (public/)
│   ├── pages/                      # HTML pages
│   │   ├── login.html              # User login page
│   │   ├── signup.html             # User registration page
│   │   ├── admin.html              # Admin dashboard
│   │   ├── charity.html            # Charity dashboard
│   │   ├── donor.html              # Donor dashboard
│   │   └── profile.html            # User profile management
│   ├── js/                         # JavaScript files
│   │   ├── auth.js                 # Authentication logic
│   │   ├── admin.js                # Admin functionality
│   │   ├── charity.js              # Charity functionality
│   │   └── donor.js                # Donor functionality
│   └── css/
│       └── styles.css              # Application styles
│
└── 🖥️ Backend (src/)
    ├── config/                     # Configuration files
    │   ├── database.js             # Database connection
    │   └── cashfree-config.js      # Payment gateway config
    ├── models/                     # Database models
    │   ├── User.js                 # User model
    │   ├── CharityProfile.js       # Charity model
    │   ├── Donation.js             # Donation model
    │   ├── Payment.js              # Payment model
    │   └── index.js                # Model associations
    ├── controllers/                # Business logic
    │   ├── authController.js       # Authentication logic
    │   ├── adminController.js      # Admin operations
    │   ├── charityController.js    # Charity operations
    │   ├── donationController.js   # Donation processing
    │   └── analyticsController.js  # Analytics and reporting
    ├── routes/                     # API endpoints
    │   ├── auth.routes.js          # Authentication routes
    │   ├── admin.routes.js         # Admin routes
    │   ├── charity.routes.js       # Charity routes
    │   ├── donation.routes.js      # Donation routes
    │   └── user.routes.js          # User routes
    ├── middleware/                 # Custom middleware
    │   └── auth.js                 # Authentication middleware
    ├── services/                   # External services
    │   ├── cashfreeService.js      # Payment processing
    │   └── emailService.js         # Email notifications
    ├── migrations/                 # Database migrations
    │   ├── 20250824090118-create-auth-users.js
    │   ├── 20250824090131-create-auth-charity-profiles.js
    │   ├── 20250824092250-create-donation-model.js
    │   └── 20250827072920-create-payments.js
    ├── utils/                      # Utility functions
    │   └── bootstrap.js            # Admin user creation
    └── server.js                   # Main application entry point
```

## 🔄 Application Flow

### 1. User Registration & Authentication Flow

```mermaid
graph TD
    A[User visits signup page] --> B{Choose Role}
    B -->|Regular User| C[Fill basic info]
    B -->|Charity| D[Fill charity details]
    C --> E[Submit registration]
    D --> E
    E --> F[Server validates data]
    F --> G[Hash password with bcrypt]
    G --> H[Save to database]
    H --> I{Role is charity?}
    I -->|Yes| J[Create charity profile with 'pending' status]
    I -->|No| K[Create user account]
    J --> L[Send welcome email]
    K --> L
    L --> M[Return JWT token]
    M --> N[Redirect to appropriate dashboard]
```

### 2. Charity Approval Workflow

```mermaid
graph TD
    A[Charity registers] --> B[Status: 'pending']
    B --> C[Admin reviews application]
    C --> D{Admin Decision}
    D -->|Approve| E[Update status to 'approved']
    D -->|Reject| F[Update status to 'rejected']
    E --> G[Send approval email]
    F --> H[Send rejection email]
    G --> I[Charity appears in public listings]
    H --> J[Charity can reapply]
```

### 3. Donation Processing Flow

```mermaid
graph TD
    A[User selects charity] --> B[Enter donation amount]
    B --> C[Click 'Donate Now']
    C --> D[Create donation record - status: 'pending']
    D --> E[Create payment order with Cashfree]
    E --> F[Redirect to payment gateway]
    F --> G[User completes payment]
    G --> H[Cashfree webhook notification]
    H --> I[Update payment status]
    I --> J{Payment successful?}
    J -->|Yes| K[Update donation status to 'completed']
    J -->|No| L[Update donation status to 'failed']
    K --> M[Send confirmation email]
    L --> N[Send failure notification]
    M --> O[Update analytics]
    N --> O
```

## 🎭 User Roles & Permissions

### 👑 Admin Role
**Capabilities:**
- ✅ View all platform statistics and analytics
- ✅ Manage all users (view, but not delete for audit purposes)
- ✅ Approve or reject charity applications
- ✅ View all donations and transactions
- ✅ Access comprehensive reporting dashboard

**Key Features:**
- Platform-wide analytics dashboard
- Charity approval/rejection workflow
- User management interface
- Financial reporting and insights

### 🏢 Charity Role
**Capabilities:**
- ✅ Manage charity profile and information
- ✅ Update mission, projects, and impact reports
- ✅ View received donations and donor statistics
- ✅ Access charity-specific analytics
- ✅ Track fundraising progress toward goals

**Key Features:**
- Charity profile management
- Donation tracking and analytics
- Impact reporting tools
- Donor engagement insights

### 👤 User Role (Donors)
**Capabilities:**
- ✅ Browse and search approved charities
- ✅ Make secure donations to chosen charities
- ✅ View personal donation history
- ✅ Track total contributions and impact
- ✅ Manage personal profile and preferences

**Key Features:**
- Charity discovery and browsing
- Secure donation processing
- Personal donation history
- Impact tracking dashboard

## 🔐 Security Implementation

### Authentication Security
```javascript
// JWT Token Generation
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Password Hashing
const passwordHash = await bcrypt.hash(password, 10);

// Token Validation Middleware
const requireAuth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findByPk(decoded.id);
  req.user = user;
  next();
};
```

### Role-Based Access Control
```javascript
const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ 
        error: `Access denied. ${role} role required.` 
      });
    }
    next();
  };
};

// Usage Examples
router.get('/admin/users', requireAuth, requireRole('admin'), getUsers);
router.post('/donations', requireAuth, requireRole('user'), createDonation);
router.get('/charity/profile', requireAuth, requireRole('charity'), getProfile);
```

### Data Security
- **Password Hashing:** bcrypt with salt rounds
- **SQL Injection Protection:** Sequelize ORM with parameterized queries
- **XSS Prevention:** Input validation and sanitization
- **CORS Configuration:** Controlled cross-origin access
- **Environment Variables:** Sensitive data in .env files

## 💳 Payment Integration

### Cashfree Payment Gateway
The platform integrates with Cashfree for secure payment processing:

```javascript
// Payment Order Creation
const createOrder = async (amount, currency, customerDetails, userId, charityId, donationId) => {
  const transaction = await sequelize.transaction();
  
  try {
    // Create order with Cashfree API
    const orderData = {
      order_id: `donation_${userId}_${Date.now()}`,
      order_amount: parseFloat(amount),
      order_currency: currency,
      customer_details: customerDetails
    };

    const response = await axios.post(CASHFREE_URL, orderData, { headers });

    // Save payment record in database
    await Payment.create({
      orderId: orderData.order_id,
      donationId: donationId,
      userId: userId,
      charityId: charityId,
      amount: amount,
      status: 'PENDING',
      paymentSessionId: response.data.payment_session_id
    }, { transaction });

    await transaction.commit();
    return response.data.payment_session_id;
    
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};
```

### Payment Flow Features
- **Secure Processing:** All payments processed through Cashfree's secure gateway
- **Multiple Payment Methods:** Credit/Debit cards, Net Banking, UPI, Wallets
- **Real-time Status Updates:** Webhook integration for instant status updates
- **Transaction History:** Complete audit trail of all payment attempts
- **Mock Mode:** Development mode with simulated payments

## 📊 Database Design

### Entity Relationship Overview
```
Users (1) ←→ (1) CharityProfiles
Users (1) ←→ (M) Donations
CharityProfiles (1) ←→ (M) Donations
Donations (1) ←→ (M) Payments
```

### Key Tables

#### Users Table
- **Primary Key:** UUID
- **Fields:** name, email, passwordHash, role, phone, address
- **Relationships:** hasOne CharityProfile, hasMany Donations

#### CharityProfiles Table
- **Primary Key:** UUID
- **Fields:** orgName, mission, location, goalAmount, status, category
- **Relationships:** belongsTo User, hasMany Donations

#### Donations Table
- **Primary Key:** UUID
- **Fields:** donorId, charityId, amount, status, message
- **Relationships:** belongsTo User, belongsTo CharityProfile, hasMany Payments

#### Payments Table
- **Primary Key:** UUID
- **Fields:** orderId, donationId, amount, status, paymentSessionId
- **Relationships:** belongsTo Donation, belongsTo User, belongsTo CharityProfile

### Database Features
- **ACID Transactions:** All financial operations use database transactions
- **UUID Primary Keys:** Globally unique identifiers for security
- **Foreign Key Constraints:** Referential integrity enforcement
- **Cascade Deletes:** Automatic cleanup of related records
- **Indexes:** Optimized queries for performance

---

*Continue reading for detailed functionality explanations, API endpoints, and deployment information...*

## 🎯 Core Functionality Breakdown

### 1. User Authentication System

**Registration Process:**
```javascript
// Frontend: signup.html + auth.js
const signup = async (userData) => {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  
  if (response.ok) {
    const { token, user } = await response.json();
    localStorage.setItem('token', token);
    redirectToDashboard(user.role);
  }
};

// Backend: authController.js
const signup = async (req, res) => {
  const { name, email, password, role } = req.body;
  
  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  
  // Create user
  const user = await User.create({ name, email, passwordHash, role });
  
  // Generate JWT token
  const token = generateToken(user);
  
  res.status(201).json({ success: true, token, user });
};
```

**Login Process:**
- User enters credentials
- Server validates against hashed password
- JWT token generated and returned
- Token stored in localStorage
- User redirected to role-specific dashboard

### 2. Charity Management System

**Charity Registration:**
```javascript
// Extended signup for charities
{
  "name": "Foundation Admin",
  "email": "admin@foundation.org",
  "password": "SecurePass123",
  "role": "charity",
  "orgName": "Help Children Foundation",
  "mission": "Helping underprivileged children",
  "location": "New York",
  "goalAmount": 100000
}
```

**Admin Approval Workflow:**
```javascript
// Admin approves charity
const approveCharity = async (charityId) => {
  await CharityProfile.update(
    { status: 'approved', approvedAt: new Date() },
    { where: { id: charityId } }
  );
  
  // Send approval email
  await emailService.sendApprovalEmail(charity.user.email, charity.orgName);
};
```

### 3. Donation Processing System

**Complete Donation Flow:**
```javascript
// Step 1: Create donation order
const createPaymentOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    // Create donation record
    const donation = await Donation.create({
      donorId: req.user.id,
      charityId: req.body.charityId,
      amount: req.body.amount,
      status: 'pending'
    }, { transaction });
    
    // Create payment order with Cashfree
    const paymentSessionId = await createOrder(
      req.body.amount, 'INR', customerDetails,
      req.user.id, req.body.charityId, donation.id
    );
    
    await transaction.commit();
    res.json({ success: true, paymentSessionId });
    
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
};

// Step 2: Process payment webhook
const handleCashfreeWebhook = async (req, res) => {
  const { order_id, order_status } = req.body;
  
  const payment = await Payment.findOne({ where: { orderId: order_id } });
  
  if (order_status === 'PAID') {
    await payment.update({ status: 'SUCCESS' });
    await payment.donation.update({ status: 'completed' });
    
    // Send confirmation email
    await emailService.sendDonationConfirmation(
      payment.user.email,
      payment.user.name,
      payment.charity.orgName,
      payment.amount
    );
  }
  
  res.json({ success: true });
};
```

## 📱 Frontend Implementation

### Page Structure & Functionality

**1. Login Page (login.html)**
- Clean, responsive login form
- Client-side validation
- JWT token handling
- Role-based redirection

**2. Signup Page (signup.html)**
- Dynamic form based on user role
- Additional fields for charity registration
- Real-time validation feedback
- Automatic login after registration

**3. Admin Dashboard (admin.html)**
- Platform statistics overview
- Charity approval/rejection interface
- User management tools
- Analytics charts and reports

**4. Charity Dashboard (charity.html)**
- Charity profile management
- Donation tracking and analytics
- Impact reporting tools
- Fundraising progress indicators

**5. Donor Dashboard (donor.html)**
- Browse approved charities
- Donation interface with payment integration
- Personal donation history
- Impact tracking

**6. Profile Page (profile.html)**
- Unified profile management
- Password change functionality
- Role-based field display
- Simple, clean interface

### JavaScript Architecture

**Authentication Module (auth.js):**
```javascript
// Token management
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const removeToken = () => localStorage.removeItem('token');

// API request wrapper with auth
const apiRequest = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  };
  
  const response = await fetch(url, { ...options, headers });
  
  if (response.status === 401) {
    removeToken();
    window.location.href = '/pages/login.html';
    return;
  }
  
  return response;
};
```

**Donation Module (donor.js):**
```javascript
// Donation processing
const makeDonation = async (charityId, amount, message) => {
  try {
    // Create payment order
    const orderResponse = await apiRequest('/api/donations/create-order', {
      method: 'POST',
      body: JSON.stringify({ charityId, amount, message })
    });
    
    const { paymentSessionId } = await orderResponse.json();
    
    // Redirect to Cashfree payment page
    window.location.href = `https://payments.cashfree.com/pay/${paymentSessionId}`;
    
  } catch (error) {
    showError('Failed to process donation: ' + error.message);
  }
};
```

## 🔧 Backend Services

### Email Service Integration

**SendGrid Email Service:**
```javascript
// services/emailService.js
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendWelcomeEmail = async (email, name, role) => {
  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: 'Welcome to Charity Platform!',
    html: `
      <h1>Welcome ${name}!</h1>
      <p>Thank you for joining as a ${role}.</p>
      ${role === 'charity' ? 
        '<p>Your application is under review. You will be notified once approved.</p>' : 
        '<p>You can now browse charities and make donations.</p>'
      }
    `
  };
  
  await sgMail.send(msg);
};

const sendDonationConfirmation = async (email, donorName, charityName, amount) => {
  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: 'Donation Confirmation',
    html: `
      <h1>Thank you for your donation!</h1>
      <p>Dear ${donorName},</p>
      <p>Your donation of ₹${amount} to ${charityName} has been processed successfully.</p>
      <p>Your generosity makes a difference!</p>
    `
  };
  
  await sgMail.send(msg);
};
```

### Analytics Service

**Real-time Analytics:**
```javascript
// controllers/analyticsController.js
const getAdminAnalytics = async (req, res) => {
  const [
    totalUsers,
    totalCharities,
    totalDonations,
    totalAmount
  ] = await Promise.all([
    User.count(),
    CharityProfile.count({ where: { status: 'approved' } }),
    Donation.count({ where: { status: 'completed' } }),
    Donation.sum('amount', { where: { status: 'completed' } })
  ]);
  
  // Get monthly donation trends
  const donationsByMonth = await Donation.findAll({
    attributes: [
      [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('createdAt')), 'month'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'total']
    ],
    where: { status: 'completed' },
    group: [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('createdAt'))],
    order: [[sequelize.fn('DATE_TRUNC', 'month', sequelize.col('createdAt')), 'ASC']]
  });
  
  res.json({
    success: true,
    analytics: {
      totalUsers,
      totalCharities,
      totalDonations,
      totalAmount: totalAmount || 0,
      donationsByMonth
    }
  });
};
```

## 🚀 Deployment & Environment

### Environment Configuration

**Required Environment Variables:**
```bash
# Server Configuration
PORT=3000
NODE_ENV=production

# Database
DATABASE_URL=postgres://user:password@localhost:5432/charity_db

# Authentication
JWT_SECRET=your_super_secret_jwt_key_here

# Admin Account
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345

# Cashfree Payment Gateway
CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key

# Email Service (Optional)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
SENDER_EMAIL=noreply@charityplatform.com
```

### Database Setup

**Migration Commands:**
```bash
# Create database
createdb charity_donation_platform

# Run migrations
npx sequelize-cli db:migrate

# Start server
npm start
```

### Development vs Production

**Development Mode:**
- Mock payment processing (no real money)
- Detailed error messages
- Console logging enabled
- Email notifications logged to console

**Production Mode:**
- Real Cashfree payment processing
- Minimal error exposure
- Structured logging
- Actual email delivery

## 📊 Key Metrics & Analytics

### Platform Metrics
- **Total Users:** All registered users
- **Active Charities:** Approved charity organizations
- **Total Donations:** Completed donation transactions
- **Total Amount Raised:** Sum of all successful donations
- **Monthly Trends:** Donation patterns over time

### User-Specific Analytics
- **For Donors:** Personal donation history, total contributed, charities supported
- **For Charities:** Donations received, donor count, fundraising progress
- **For Admins:** Platform-wide statistics, approval rates, growth metrics

## 🔍 Testing & Quality Assurance

### Manual Testing Checklist
- ✅ User registration and login
- ✅ Charity approval workflow
- ✅ Donation processing end-to-end
- ✅ Payment gateway integration
- ✅ Email notifications
- ✅ Role-based access control
- ✅ Responsive design on mobile/desktop

### Security Testing
- ✅ JWT token validation
- ✅ Role-based authorization
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ Password security

## 🎯 Future Enhancements

### Planned Features
- **Advanced Analytics:** More detailed reporting and insights
- **Mobile App:** Native iOS/Android applications
- **Social Features:** Donor recognition, charity updates
- **Recurring Donations:** Subscription-based giving
- **Multi-language Support:** Internationalization
- **Advanced Search:** Filters, categories, location-based search

### Technical Improvements
- **Caching:** Redis for improved performance
- **CDN Integration:** Faster static asset delivery
- **Monitoring:** Application performance monitoring
- **Testing:** Automated test suites
- **CI/CD:** Automated deployment pipeline

## 🏆 Project Achievements

### Technical Excellence
- ✅ **Secure Architecture:** JWT authentication, role-based access
- ✅ **Database Integrity:** ACID transactions for financial operations
- ✅ **Payment Integration:** Secure Cashfree gateway integration
- ✅ **Responsive Design:** Works on all device sizes
- ✅ **Clean Code:** Well-organized MVC architecture

### Business Value
- ✅ **User-Friendly:** Intuitive interface for all user types
- ✅ **Secure Payments:** Safe donation processing
- ✅ **Transparency:** Clear tracking and reporting
- ✅ **Scalable:** Architecture supports growth
- ✅ **Maintainable:** Well-documented and organized code

---

**🎉 The Charity Donation Platform successfully demonstrates full-stack development skills with real-world functionality, secure payment processing, and professional-grade architecture!**

## 📚 Documentation References

- [API Routes Documentation](./API_ROUTES.md)
- [Database Design Documentation](./DATABASE_DESIGN.md)
- [Database Transactions Documentation](./DATABASE_TRANSACTIONS.md)
- [Express Middlewares Documentation](./EXPRESS_MIDDLEWARES.md)
- [MVC Architecture Documentation](./MVC_ARCHITECTURE.md)
- [Request-Response Cycle Documentation](./REQUEST_RESPONSE_CYCLE.md)
