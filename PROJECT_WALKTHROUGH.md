# 🎯 Charity Donation Platform - Interview Walkthrough

## 📋 Project Overview

**Project Name:** Charity Donation Platform  
**Tech Stack:** Node.js, Express.js, PostgreSQL, Sequelize ORM, JWT Authentication, Razorpay Integration  
**Architecture:** MVC Pattern with RESTful APIs  
**Frontend:** Vanilla JavaScript, HTML5, CSS3  

### 🎯 Core Functionality
- Multi-role authentication system (Admin, Charity, Donor)
- Charity registration and approval workflow
- Payment processing with Razorpay integration
- Real-time analytics and reporting
- Email notification system
- Role-based access control

---

## 🟩 Backend & Database (Sequelize + SQL)

### Sequelize Basics
**What:** Sequelize is an ORM (Object-Relational Mapping) for Node.js that works with SQL databases using models.

**How I Used It:**
```javascript
// Model Definition Example
const { DataTypes } = require('sequelize');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'charity', 'user'),
    defaultValue: 'user'
  }
});
```

**Why:** Provides type safety, validation, and easier database operations compared to raw SQL.

### Model Associations (One-to-Many, Many-to-Many)

**Relationships in My Project:**

1. **One-to-Many: User → Donations**
```javascript
// In models/index.js
User.hasMany(Donation, { foreignKey: 'userId' });
Donation.belongsTo(User, { foreignKey: 'userId' });
```

2. **One-to-One: User → CharityProfile**
```javascript
User.hasOne(CharityProfile, { foreignKey: 'userId' });
CharityProfile.belongsTo(User, { foreignKey: 'userId' });
```

3. **One-to-Many: CharityProfile → Donations**
```javascript
CharityProfile.hasMany(Donation, { foreignKey: 'charityId' });
Donation.belongsTo(CharityProfile, { foreignKey: 'charityId', as: 'charity' });
```

**Usage Example:**
```javascript
// Getting donations with associated charity and user data
const donations = await Donation.findAll({
  include: [
    { model: User, attributes: ['name', 'email'] },
    { model: CharityProfile, as: 'charity', attributes: ['orgName', 'category'] }
  ]
});
```

### Sequelize Transactions

**Where I Used Transactions:**
```javascript
// In donation confirmation process
const confirmPayment = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    // Update donation status
    await donation.update({ status: 'completed' }, { transaction });
    
    // Send confirmation email
    await emailService.sendDonationConfirmation(
      donation.user.email,
      donation.user.name,
      donation.charity.orgName,
      donation.amount,
      donation.id
    );
    
    await transaction.commit();
    res.json({ success: true });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: 'Payment confirmation failed' });
  }
};
```

**Why:** Ensures data consistency - if email sending fails, donation status won't be updated.

### Raw SQL Queries with Sequelize

**When I Used Raw Queries:**
```javascript
// Complex analytics query that's easier with raw SQL
const getDonationTrends = async () => {
  const [results] = await sequelize.query(`
    SELECT 
      DATE_TRUNC('month', "createdAt") as month,
      COUNT(*) as donation_count,
      SUM(amount) as total_amount,
      AVG(amount) as avg_amount
    FROM "Donations" 
    WHERE status = 'completed'
    GROUP BY DATE_TRUNC('month', "createdAt")
    ORDER BY month DESC
    LIMIT 12
  `);
  return results;
};
```

**Why:** Complex aggregations and date functions are more efficient with raw SQL.

### SQL Fundamentals Used

**CRUD Operations:**
- **CREATE:** `INSERT INTO` for new users, donations, charities
- **READ:** `SELECT` with JOINs for fetching related data
- **UPDATE:** `UPDATE` for charity approval, profile updates
- **DELETE:** `DELETE` for removing users (admin functionality)

**JOINs:**
```sql
-- Getting donation history with charity details
SELECT d.amount, d.status, c.orgName, c.category
FROM Donations d
INNER JOIN CharityProfiles c ON d.charityId = c.id
WHERE d.userId = ?
```

**Aggregate Functions:**
```sql
-- Analytics queries
SELECT 
  COUNT(*) as total_donations,
  SUM(amount) as total_amount,
  AVG(amount) as average_donation
FROM Donations 
WHERE status = 'completed'
```

### Database Design

**Tables & Relationships:**

1. **AuthUsers** (Main user table)
   - id (UUID, Primary Key)
   - name, email, passwordHash, role
   - phone, address (optional)

2. **CharityProfiles** (Charity-specific data)
   - id (UUID, Primary Key)
   - userId (Foreign Key → AuthUsers)
   - orgName, description, category, website
   - status (pending/approved/rejected)

3. **Donations** (Transaction records)
   - id (UUID, Primary Key)
   - userId (Foreign Key → AuthUsers)
   - charityId (Foreign Key → CharityProfiles)
   - amount, status, paymentId
   - razorpayOrderId, razorpayPaymentId

**Design Decisions:**
- Used UUIDs for better security and scalability
- Separated user auth from charity profiles for flexibility
- Indexed frequently queried fields (email, status, createdAt)

---

## 🟩 Backend (Express.js & Architecture)

### Express Middlewares

**Authentication Middleware:**
```javascript
const requireAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};
```

**Role-based Authorization:**
```javascript
const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};
```

**Body Parsing Middleware:**
```javascript
// Different parsing for different routes
app.use('/api/donations/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
```

### Error-handling Middleware

**Global Error Handler:**
```javascript
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map(e => e.message)
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // Default error
  res.status(500).json({ error: 'Internal server error' });
};

app.use(errorHandler);
```

### MVC Architecture

**Model (Data Layer):**
```javascript
// models/User.js - Data structure and validation
const User = sequelize.define('User', {
  // Model definition
});
```

**Controller (Business Logic):**
```javascript
// controllers/authController.js - Request handling
const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Business logic
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, passwordHash: hashedPassword, role
    });
    
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
    
    res.status(201).json({ user, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

**Routes (API Endpoints):**
```javascript
// routes/auth.routes.js - URL mapping
const router = express.Router();
router.post('/signup', signup);
router.post('/login', login);
router.get('/me', requireAuth, me);
```

### Request-Response Cycle

**Flow in My Project:**
1. **Client Request:** Frontend sends POST to `/api/auth/login`
2. **Middleware Chain:** CORS → Body Parser → Route Handler
3. **Controller:** `authController.login()` processes request
4. **Model:** Sequelize queries database
5. **Response:** JSON with user data and JWT token

### API Routes Structure

**Protected Routes Example:**
```javascript
// Admin routes - require auth + admin role
router.use(requireAuth, requireRole('admin'));
router.get('/analytics', getAdminAnalytics);
router.patch('/charities/:id/approve', approveCharity);

// User routes - require auth + user role
router.post('/donations/create-order', requireAuth, requireRole('user'), createPaymentOrder);
```

**CRUD Pattern:**
- **POST** `/api/charities` - Create charity profile
- **GET** `/api/charities` - Read all charities
- **PUT** `/api/charities/me/profile` - Update charity profile
- **DELETE** `/api/admin/users/:id` - Delete user (admin only)

---

## 🟨 Project-Specific Understanding

### Project Walkthrough

**End-to-End Flow:**

1. **User Registration:**
   - Frontend form → POST `/api/auth/signup`
   - Password hashed with bcrypt
   - User stored in database
   - JWT token generated and returned

2. **Charity Registration:**
   - Charity user creates profile → POST `/api/charities/me/profile`
   - Status set to 'pending'
   - Admin notification sent

3. **Admin Approval:**
   - Admin views pending charities → GET `/api/admin/charities?status=pending`
   - Admin approves → PATCH `/api/admin/charities/:id/approve`
   - Email notification sent to charity

4. **Donation Process:**
   - User selects charity → GET `/api/charities`
   - Creates payment order → POST `/api/donations/create-order`
   - Razorpay payment processing
   - Payment confirmation → POST `/api/donations/confirm`
   - Email notification and database update

### Authentication (JWT, bcrypt)

**Password Hashing:**
```javascript
// During signup
const hashedPassword = await bcrypt.hash(password, 10);

// During login
const isValidPassword = await bcrypt.compare(password, user.passwordHash);
```

**JWT Implementation:**
```javascript
// Token generation
const token = jwt.sign(
  { id: user.id, role: user.role }, 
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Token verification
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

**Security Features:**
- Passwords never stored in plain text
- JWT tokens expire after 24 hours
- Role-based access control
- Input validation and sanitization

### Error Handling

**Try-Catch Pattern:**
```javascript
const createPaymentOrder = async (req, res) => {
  try {
    const { charityId, amount } = req.body;
    
    // Validation
    if (!charityId || !amount || amount < 1) {
      return res.status(400).json({ error: 'Invalid input data' });
    }
    
    // Business logic
    const order = await razorpayService.createOrder(amount);
    
    res.json({ success: true, data: order });
  } catch (error) {
    console.error('Payment order creation failed:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  }
};
```

**Status Codes Used:**
- **200:** Success
- **201:** Created (new user/charity)
- **400:** Bad Request (validation errors)
- **401:** Unauthorized (no token)
- **403:** Forbidden (wrong role)
- **404:** Not Found
- **500:** Internal Server Error

### Testing Strategy

**API Testing with Postman:**

1. **Authentication Flow:**
   ```bash
   POST /api/auth/signup
   Body: { "name": "Test User", "email": "test@example.com", "password": "Test123", "role": "user" }
   
   POST /api/auth/login  
   Body: { "email": "test@example.com", "password": "Test123" }
   ```

2. **Protected Endpoints:**
   ```bash
   GET /api/admin/analytics
   Headers: Authorization: Bearer <jwt_token>
   ```

3. **Edge Cases Tested:**
   - Invalid credentials
   - Expired tokens
   - Missing required fields
   - Unauthorized access attempts
   - Payment failures

---

## 🟪 JavaScript Essentials

### ES6 Features Used

**let/const:**
```javascript
const JWT_SECRET = process.env.JWT_SECRET; // Immutable
let userRole = 'user'; // Mutable when needed
```

**Arrow Functions:**
```javascript
// Middleware
const requireAuth = (req, res, next) => {
  // Authentication logic
};

// Array methods
const approvedCharities = charities.filter(charity => charity.status === 'approved');
```

**Destructuring:**
```javascript
// Request body destructuring
const { name, email, password, role } = req.body;

// Object destructuring in responses
const { user, token } = await authService.login(email, password);
```

**Template Literals:**
```javascript
// Email templates
const emailHtml = `
  <h2>Welcome ${userName}!</h2>
  <p>Your donation of $${amount} has been processed.</p>
`;

// Database queries
const query = `SELECT * FROM donations WHERE userId = '${userId}'`;
```

**Async/Await:**
```javascript
const getUserDonations = async (req, res) => {
  try {
    const donations = await Donation.findAll({
      where: { userId: req.user.id },
      include: [{ model: CharityProfile, as: 'charity' }]
    });
    
    res.json({ success: true, data: donations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**Spread/Rest Operators:**
```javascript
// Spreading user data
const userResponse = {
  ...user.dataValues,
  token: generatedToken
};

// Rest parameters
const createUser = async (userData, ...additionalFields) => {
  // Function logic
};
```

### Object Modularity

**Module Exports (CommonJS):**
```javascript
// services/emailService.js
class EmailService {
  async sendWelcomeEmail(email, name) {
    // Email logic
  }
}

module.exports = new EmailService();
```

**Requiring Modules:**
```javascript
// controllers/authController.js
const emailService = require('../services/emailService');
const { User } = require('../models');
```

**File Organization:**
```
src/
├── controllers/     # Request handlers
├── models/         # Database models
├── routes/         # API routes
├── services/       # Business logic
├── middleware/     # Custom middleware
└── utils/          # Helper functions
```

### Async Operations

**Promises Chain (Legacy):**
```javascript
// Old approach
User.findByPk(userId)
  .then(user => {
    return Donation.findAll({ where: { userId: user.id } });
  })
  .then(donations => {
    res.json(donations);
  })
  .catch(error => {
    res.status(500).json({ error: error.message });
  });
```

**Async/Await (Modern):**
```javascript
// Modern approach
try {
  const user = await User.findByPk(userId);
  const donations = await Donation.findAll({ where: { userId: user.id } });
  res.json(donations);
} catch (error) {
  res.status(500).json({ error: error.message });
}
```

**Parallel Async Operations:**
```javascript
const getAnalytics = async () => {
  const [totalDonations, totalUsers, totalCharities] = await Promise.all([
    Donation.count({ where: { status: 'completed' } }),
    User.count(),
    CharityProfile.count({ where: { status: 'approved' } })
  ]);
  
  return { totalDonations, totalUsers, totalCharities };
};
```

### DOM Manipulation

**Element Selection:**
```javascript
// Single element
const loginForm = document.getElementById('loginForm');
const submitButton = document.querySelector('.btn-primary');

// Multiple elements
const donationCards = document.querySelectorAll('.donation-card');
```

**Content Updates:**
```javascript
// Update text content
document.getElementById('userName').textContent = user.name;

// Update HTML content
const donationsList = document.getElementById('donationsList');
donationsList.innerHTML = donations.map(donation => `
  <div class="donation-item">
    <h3>${donation.charity.orgName}</h3>
    <p>Amount: $${donation.amount}</p>
  </div>
`).join('');
```

**Event Handling:**
```javascript
// Form submission
document.getElementById('donationForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const amount = formData.get('amount');
  const charityId = formData.get('charityId');
  
  try {
    const response = await fetch('/api/donations/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, charityId })
    });
    
    const result = await response.json();
    // Handle response
  } catch (error) {
    console.error('Donation failed:', error);
  }
});
```

---

## 🟥 Version Control (Git)

### Git Workflow Used

**Basic Commands:**
```bash
# Initialize repository
git init

# Add files to staging
git add .
git add src/controllers/authController.js

# Commit changes
git commit -m "Add user authentication system"

# Push to remote
git push origin main

# Pull latest changes
git pull origin main
```

**Branching Strategy:**
```bash
# Create feature branch
git checkout -b feature/payment-integration

# Work on feature, then merge
git checkout main
git merge feature/payment-integration

# Delete feature branch
git branch -d feature/payment-integration
```

**Commit History Example:**
```
feat: Add Razorpay payment integration
feat: Implement charity approval system  
fix: Resolve JWT token expiration issue
docs: Update API documentation
refactor: Optimize database queries
```

---

## 🎯 Interview Talking Points

### Technical Decisions Made

1. **Why Sequelize over Raw SQL?**
   - Type safety and validation
   - Easier migrations and model relationships
   - Protection against SQL injection
   - Better code maintainability

2. **Why JWT over Sessions?**
   - Stateless authentication
   - Better for API-first architecture
   - Scalable across multiple servers
   - Mobile app friendly

3. **Why PostgreSQL over MongoDB?**
   - ACID compliance for financial transactions
   - Strong consistency requirements
   - Complex relationships between entities
   - Better for analytics queries

### Challenges Faced & Solutions

1. **Challenge:** Payment integration without real credentials
   **Solution:** Implemented mock payment system for development

2. **Challenge:** Complex database relationships
   **Solution:** Used Sequelize associations and proper foreign keys

3. **Challenge:** Role-based access control
   **Solution:** Created middleware chain for authentication and authorization

### Performance Optimizations

1. **Database Indexing:** Added indexes on frequently queried fields
2. **Query Optimization:** Used includes for eager loading related data
3. **Caching Strategy:** Implemented basic caching for static data
4. **Error Handling:** Proper error boundaries to prevent crashes

### Security Measures

1. **Password Security:** bcrypt hashing with salt rounds
2. **JWT Security:** Token expiration and secret key protection
3. **Input Validation:** Sequelize validations and custom middleware
4. **SQL Injection Prevention:** Parameterized queries through ORM
5. **CORS Configuration:** Proper cross-origin resource sharing setup

This walkthrough demonstrates a solid understanding of full-stack development principles, database design, security best practices, and modern JavaScript development patterns.
