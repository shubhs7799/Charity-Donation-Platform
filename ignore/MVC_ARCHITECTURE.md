# 🏗️ MVC Architecture Explained (Simple Words)

## What is MVC Architecture?

**MVC** stands for **Model-View-Controller**. It's like organizing your house into different rooms for different purposes:

- 🏠 **Model** = Storage Room (where you keep your stuff)
- 🎮 **Controller** = Kitchen (where you prepare and process things)
- 👁️ **View** = Living Room (where guests see and interact)

In our Charity Donation Platform, we separate code into these three parts to keep everything organized and easy to manage.

## 🎯 Why Use MVC Architecture?

### Without MVC (Messy Code)
```javascript
// ❌ Everything mixed together - CONFUSING!
app.post('/login', (req, res) => {
  // Database stuff mixed with business logic mixed with response
  const user = database.findUser(req.body.email);
  if (user && bcrypt.compare(req.body.password, user.password)) {
    const token = jwt.sign({id: user.id}, 'secret');
    res.json({token: token, user: user});
  } else {
    res.status(401).json({error: 'Invalid credentials'});
  }
});
```

### With MVC (Clean & Organized)
```javascript
// ✅ Each part has its own job - CLEAR!

// MODEL - Handles data
const User = sequelize.define('User', {...});

// CONTROLLER - Handles business logic
const login = async (req, res) => {
  const user = await User.findOne({where: {email: req.body.email}});
  // ... login logic
};

// ROUTE - Handles endpoints
router.post('/login', login);
```

## 📁 Our Project Structure

```
src/
├── models/          📦 MODEL - Data & Database
│   ├── User.js
│   ├── Donation.js
│   ├── CharityProfile.js
│   └── Payment.js
├── controllers/     🎮 CONTROLLER - Business Logic
│   ├── authController.js
│   ├── donationController.js
│   ├── charityController.js
│   └── adminController.js
├── routes/          🛣️ ROUTES - API Endpoints
│   ├── auth.routes.js
│   ├── donation.routes.js
│   ├── charity.routes.js
│   └── admin.routes.js
└── services/        🔧 SERVICES - Helper Functions
    ├── emailService.js
    └── cashfreeService.js
```

## 📦 MODEL - The Data Layer

### What Models Do (Simple Explanation)
Models are like **filing cabinets** that:
- 📁 Store data in organized folders (database tables)
- 🔍 Help you find specific files (database queries)
- ✅ Make sure files are properly formatted (validation)
- 🔗 Show how files relate to each other (relationships)

### Example: User Model

**File:** `src/models/User.js`

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    // 📝 Define what data we can store
    id: {
      type: DataTypes.UUID,           // Unique ID for each user
      defaultValue: DataTypes.UUIDV4, // Auto-generate ID
      primaryKey: true,               // This is the main identifier
      allowNull: false                // Must have a value
    },
    name: {
      type: DataTypes.STRING,         // Text field
      allowNull: false                // Name is required
    },
    email: {
      type: DataTypes.STRING,         // Text field
      allowNull: false,               // Email is required
      unique: true,                   // No duplicate emails
      validate: {
        isEmail: true                 // Must be valid email format
      },
      set(value) {
        // 🔄 Automatically convert to lowercase
        this.setDataValue('email', value.toLowerCase());
      }
    },
    passwordHash: {
      type: DataTypes.STRING,         // Encrypted password
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('admin', 'charity', 'user'), // Only these 3 options
      allowNull: false
    }
  }, {
    tableName: 'AuthUsers'            // Database table name
  });

  // 🔗 Define relationships with other models
  User.associate = (models) => {
    // One user can have one charity profile
    User.hasOne(models.CharityProfile, {
      foreignKey: 'userId',
      as: 'charityProfile'
    });
    
    // One user can make many donations
    User.hasMany(models.Donation, {
      foreignKey: 'donorId',
      as: 'donations'
    });
  };

  return User;
};
```

**What This Model Does:**
- 📋 Defines what user information we can store
- ✅ Validates data (email format, required fields)
- 🔗 Shows relationships (user → charity profile, user → donations)
- 🛡️ Ensures data integrity

### Example: Donation Model

**File:** `src/models/Donation.js`

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Donation = sequelize.define('Donation', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    donorId: {                        // Who made the donation
      type: DataTypes.UUID,
      allowNull: false,
      references: {                   // 🔗 Links to User table
        model: 'AuthUsers',
        key: 'id'
      }
    },
    charityId: {                      // Who received the donation
      type: DataTypes.UUID,
      allowNull: false,
      references: {                   // 🔗 Links to CharityProfile table
        model: 'AuthCharityProfiles',
        key: 'id'
      }
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2), // Money with 2 decimal places
      allowNull: false,
      validate: {
        min: 0.01                     // ✅ Minimum $0.01
      }
    },
    status: {
      type: DataTypes.STRING,         // 'pending', 'completed', 'failed'
      allowNull: false,
      defaultValue: 'completed'
    },
    message: {                        // Optional message from donor
      type: DataTypes.TEXT,
      allowNull: true
    }
  });

  // 🔗 Define relationships
  Donation.associate = (models) => {
    // Donation belongs to a user (donor)
    Donation.belongsTo(models.User, {
      foreignKey: 'donorId',
      as: 'user'
    });
    
    // Donation belongs to a charity
    Donation.belongsTo(models.CharityProfile, {
      foreignKey: 'charityId',
      as: 'charity'
    });
  };

  return Donation;
};
```

## 🎮 CONTROLLER - The Business Logic Layer

### What Controllers Do (Simple Explanation)
Controllers are like **chefs in a kitchen** that:
- 📥 Take orders (receive requests)
- 🔍 Check ingredients (validate input)
- 👨‍🍳 Cook the meal (process business logic)
- 🍽️ Serve the dish (send response)

### Example: Auth Controller

**File:** `src/controllers/authController.js`

```javascript
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, CharityProfile } = require('../models'); // 📦 Import models
const emailService = require('../services/emailService'); // 🔧 Import services

// 🔑 Helper function to create JWT tokens
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// 📝 User Registration Controller
const signup = async (req, res) => {
  try {
    // 📥 Get data from request
    const { name, email, password, role, orgName, mission, location, goalAmount } = req.body;

    // ✅ Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ 
        error: 'Name, email, password, and role are required' 
      });
    }

    // ✅ Validate role (prevent admin creation)
    if (!['charity', 'user'].includes(role)) {
      return res.status(400).json({ 
        error: 'Role must be either charity or user' 
      });
    }

    // ✅ Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // 🔒 Hash the password for security
    const passwordHash = await bcrypt.hash(password, 10);

    // 💾 Create user in database
    const user = await User.create({
      name,
      email,
      passwordHash,
      role
    });

    // 🏢 If charity, create charity profile
    if (role === 'charity') {
      await CharityProfile.create({
        userId: user.id,
        orgName: orgName || name,
        mission,
        location,
        goalAmount,
        status: 'pending' // Needs admin approval
      });
    }

    // 🔑 Generate JWT token
    const token = generateToken(user);

    // 📧 Send welcome email
    try {
      await emailService.sendWelcomeEmail(user.email, user.name, user.role);
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    // 🍽️ Send success response
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 🔑 User Login Controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // 🔍 Find user in database
    const user = await User.findOne({ 
      where: { email },
      include: [{
        model: CharityProfile,
        as: 'charityProfile',
        required: false
      }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 🔒 Check password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 🔑 Generate token
    const token = generateToken(user);

    // 🍽️ Send success response
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        charityProfile: user.charityProfile
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login };
```

### Example: Donation Controller

**File:** `src/controllers/donationController.js`

```javascript
const { User, CharityProfile, Donation, Payment } = require('../models');
const { createOrder } = require('../services/cashfreeService');

// 💰 Create Donation Controller
const createPaymentOrder = async (req, res) => {
  try {
    const { charityId, amount } = req.body;
    const userId = req.user.id; // From auth middleware

    // ✅ Validate input
    if (!charityId || !amount || amount <= 0) {
      return res.status(400).json({ 
        error: 'Charity ID and valid amount are required' 
      });
    }

    // 🔍 Find charity
    const charity = await CharityProfile.findOne({
      where: { id: charityId, status: 'approved' },
      include: [{ model: User, as: 'user' }]
    });

    if (!charity) {
      return res.status(404).json({ 
        error: 'Charity not found or not approved' 
      });
    }

    // 💾 Create donation record
    const donation = await Donation.create({
      donorId: userId,
      charityId,
      amount,
      status: 'pending',
      message: `Donation to ${charity.orgName}`
    });

    // 💳 Create payment order with Cashfree
    const paymentSessionId = await createOrder(
      amount,
      'INR',
      {
        customer_id: userId,
        customer_email: req.user.email,
        customer_phone: req.user.phone || '9999999999'
      },
      userId,
      charityId,
      donation.id
    );

    // 🍽️ Send response
    res.status(201).json({
      success: true,
      message: 'Payment order created successfully',
      donation: {
        id: donation.id,
        amount: donation.amount,
        charity: charity.orgName
      },
      paymentSessionId
    });

  } catch (error) {
    console.error('Error creating payment order:', error);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
};

module.exports = { createPaymentOrder };
```

## 🛣️ ROUTES - The Endpoint Layer

### What Routes Do (Simple Explanation)
Routes are like **road signs** that:
- 🗺️ Show which path leads where
- 🚦 Direct traffic to the right destination
- 🛡️ Check if you're allowed to go there (authentication)
- 📍 Connect URLs to the right controller functions

### Example: Auth Routes

**File:** `src/routes/auth.routes.js`

```javascript
const express = require('express');
// 🎮 Import controller functions
const { signup, login, me, updateProfile, changePassword } = require('../controllers/authController');
// 🛡️ Import middleware
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// 📝 Public routes (no authentication needed)
router.post('/signup', signup);           // POST /api/auth/signup
router.post('/login', login);             // POST /api/auth/login

// 🔒 Protected routes (authentication required)
router.get('/me', requireAuth, me);                           // GET /api/auth/me
router.put('/profile', requireAuth, updateProfile);          // PUT /api/auth/profile
router.put('/change-password', requireAuth, changePassword); // PUT /api/auth/change-password

module.exports = router;
```

### Example: Donation Routes

**File:** `src/routes/donation.routes.js`

```javascript
const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
// 🎮 Import controller functions
const { 
  createPaymentOrder, 
  processPaymentReturn, 
  getUserDonations,
  getCharityDonations,
  getDonationById 
} = require('../controllers/donationController');

const router = express.Router();

// 💰 Donation creation (only regular users can donate)
router.post('/create', requireAuth, requireRole('user'), createPaymentOrder);

// 📊 Get user's donation history
router.get('/user/me', requireAuth, requireRole('user'), getUserDonations);

// 🏢 Get charity's received donations
router.get('/charity/me', requireAuth, requireRole('charity'), getCharityDonations);

// 🔍 Get specific donation details
router.get('/:id', requireAuth, getDonationById);

// 💳 Payment processing
router.get('/payment-return', processPaymentReturn);

module.exports = router;
```

### Example: Admin Routes

**File:** `src/routes/admin.routes.js`

```javascript
const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
// 🎮 Import controller functions
const { 
  getAllUsers, 
  getAllCharities, 
  approveCharity, 
  rejectCharity, 
  deleteUser,
  getPlatformStats 
} = require('../controllers/adminController');

const router = express.Router();

// 🛡️ All admin routes require admin role
router.use(requireAuth, requireRole('admin'));

// 👥 User management
router.get('/users', getAllUsers);           // GET /api/admin/users
router.delete('/users/:id', deleteUser);    // DELETE /api/admin/users/:id

// 🏢 Charity management
router.get('/charities', getAllCharities);                    // GET /api/admin/charities
router.put('/charities/:id/approve', approveCharity);        // PUT /api/admin/charities/:id/approve
router.put('/charities/:id/reject', rejectCharity);          // PUT /api/admin/charities/:id/reject

// 📊 Platform statistics
router.get('/stats', getPlatformStats);     // GET /api/admin/stats

module.exports = router;
```

## 🔄 How MVC Works Together (Complete Flow)

### Example: User Makes a Donation

```
1. 🌐 USER CLICKS "Donate $50" BUTTON
   Frontend sends: POST /api/donations/create
   Body: { charityId: "uuid-123", amount: 50 }
   Headers: { Authorization: "Bearer jwt-token" }

2. 🛣️ ROUTE RECEIVES REQUEST
   File: src/routes/donation.routes.js
   Route: router.post('/create', requireAuth, requireRole('user'), createPaymentOrder)
   
   ✅ Checks authentication (requireAuth middleware)
   ✅ Checks user role (requireRole('user') middleware)
   ✅ Passes to controller function (createPaymentOrder)

3. 🎮 CONTROLLER PROCESSES REQUEST
   File: src/controllers/donationController.js
   Function: createPaymentOrder()
   
   📥 Gets data from req.body: { charityId, amount }
   📥 Gets user from req.user (set by auth middleware)
   ✅ Validates input data
   🔍 Uses MODEL to find charity in database
   💾 Uses MODEL to create donation record
   💳 Calls payment service to create payment order
   🍽️ Sends response back to user

4. 📦 MODELS HANDLE DATABASE
   Files: src/models/CharityProfile.js, src/models/Donation.js
   
   🔍 CharityProfile.findOne() - finds charity
   💾 Donation.create() - saves donation to database
   ✅ Validates data according to model rules
   🔗 Maintains relationships between tables

5. 🍽️ RESPONSE SENT BACK
   Controller sends JSON response:
   {
     "success": true,
     "message": "Payment order created successfully",
     "donation": { "id": "uuid", "amount": 50, "charity": "Help Foundation" },
     "paymentSessionId": "session_123"
   }

6. 🌐 FRONTEND RECEIVES RESPONSE
   JavaScript processes response and redirects to payment page
```

## 🎯 Benefits of MVC in Our Project

### 1. 🧹 **Clean Organization**
```
❌ Without MVC: Everything mixed together
✅ With MVC: Each part has its own job
```

### 2. 🔧 **Easy Maintenance**
```
Need to change how donations work?
✅ Only modify donationController.js
✅ Routes and Models stay the same
```

### 3. 👥 **Team Collaboration**
```
✅ Frontend developer works on Views
✅ Backend developer works on Controllers
✅ Database expert works on Models
✅ Everyone can work simultaneously
```

### 4. 🧪 **Easy Testing**
```javascript
// Test controller logic separately
const { createPaymentOrder } = require('../controllers/donationController');

// Test model validation separately
const { User } = require('../models/User');

// Test routes separately
const request = require('supertest');
const app = require('../server');
```

### 5. 🔄 **Reusability**
```javascript
// Same model used by different controllers
const { User } = require('../models');

// In authController.js
const user = await User.findByPk(userId);

// In adminController.js  
const users = await User.findAll();

// In donationController.js
const donor = await User.findByPk(donorId);
```

## 📊 MVC Flow Examples

### Example 1: User Login

```
🌐 Frontend: POST /api/auth/login { email, password }
    ↓
🛣️ Route: auth.routes.js → router.post('/login', login)
    ↓
🎮 Controller: authController.js → login()
    ├── Validate input
    ├── 📦 User.findOne() → Find user in database
    ├── Compare password
    ├── Generate JWT token
    └── Send response
    ↓
🍽️ Response: { success: true, token: "jwt", user: {...} }
```

### Example 2: Admin Approves Charity

```
🌐 Frontend: PUT /api/admin/charities/uuid-123/approve
    ↓
🛣️ Route: admin.routes.js → router.put('/charities/:id/approve', approveCharity)
    ├── requireAuth middleware ✅
    ├── requireRole('admin') middleware ✅
    └── Pass to controller
    ↓
🎮 Controller: adminController.js → approveCharity()
    ├── Get charityId from req.params.id
    ├── 📦 CharityProfile.findByPk() → Find charity
    ├── 📦 charity.update({ status: 'approved' }) → Update status
    ├── Send approval email
    └── Send response
    ↓
🍽️ Response: { success: true, message: "Charity approved" }
```

### Example 3: Get Donation History

```
🌐 Frontend: GET /api/donations/user/me
    ↓
🛣️ Route: donation.routes.js → router.get('/user/me', requireAuth, requireRole('user'), getUserDonations)
    ├── requireAuth middleware ✅ (sets req.user)
    ├── requireRole('user') middleware ✅
    └── Pass to controller
    ↓
🎮 Controller: donationController.js → getUserDonations()
    ├── Get userId from req.user.id
    ├── 📦 Donation.findAll({ where: { donorId: userId } }) → Get user's donations
    ├── Include charity information
    └── Send response
    ↓
🍽️ Response: { success: true, donations: [...] }
```

## 🔧 Services Layer (Bonus)

### What Services Do
Services are like **specialized tools** that:
- 🔧 Handle complex operations
- 📧 Send emails
- 💳 Process payments
- 🔄 Can be used by multiple controllers

### Example: Email Service

**File:** `src/services/emailService.js`

```javascript
const sgMail = require('@sendgrid/mail');

const sendWelcomeEmail = async (email, name, role) => {
  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: 'Welcome to Charity Platform!',
    html: `
      <h1>Welcome ${name}!</h1>
      <p>Thank you for joining as a ${role}.</p>
    `
  };
  
  await sgMail.send(msg);
};

module.exports = { sendWelcomeEmail };
```

### Example: Payment Service

**File:** `src/services/cashfreeService.js`

```javascript
const axios = require('axios');

const createOrder = async (amount, currency, customerDetails, userId, charityId, donationId) => {
  const orderData = {
    order_amount: amount,
    order_currency: currency,
    customer_details: customerDetails
  };
  
  const response = await axios.post(CASHFREE_URL, orderData, { headers });
  
  // Save payment record to database
  await Payment.create({
    orderId: response.data.order_id,
    donationId,
    userId,
    charityId,
    amount,
    status: 'PENDING'
  });
  
  return response.data.payment_session_id;
};

module.exports = { createOrder };
```

## 🏆 MVC Best Practices in Our Project

### 1. ✅ **Keep Controllers Thin**
```javascript
// ✅ GOOD - Controller focuses on coordination
const createDonation = async (req, res) => {
  try {
    const donation = await donationService.createDonation(req.body, req.user);
    res.json({ success: true, donation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ❌ BAD - Controller has too much business logic
const createDonation = async (req, res) => {
  // 50 lines of validation, processing, email sending, etc.
};
```

### 2. ✅ **Keep Models Focused on Data**
```javascript
// ✅ GOOD - Model defines data structure and relationships
const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true }
});

// ❌ BAD - Model has business logic
const User = sequelize.define('User', {
  // ... fields
  sendWelcomeEmail() { /* email logic */ } // This belongs in service
});
```

### 3. ✅ **Keep Routes Simple**
```javascript
// ✅ GOOD - Route just connects URL to controller
router.post('/donations', requireAuth, createDonation);

// ❌ BAD - Route has business logic
router.post('/donations', requireAuth, (req, res) => {
  // 20 lines of donation processing logic
});
```

## 🎯 Summary

### MVC in Simple Words:

1. **📦 MODEL** = **Data Storage**
   - Like a filing cabinet
   - Stores user info, donations, charities
   - Makes sure data is valid and organized

2. **🎮 CONTROLLER** = **Brain/Chef**
   - Like a chef in kitchen
   - Takes requests, processes them, sends responses
   - Contains all the business logic

3. **🛣️ ROUTES** = **Road Signs**
   - Like GPS directions
   - Shows which URL goes to which controller
   - Handles authentication and permissions

### Why MVC is Great:
- 🧹 **Clean Code** - Everything has its place
- 🔧 **Easy to Fix** - Change one part without breaking others
- 👥 **Team Friendly** - Multiple people can work on different parts
- 🧪 **Easy to Test** - Test each part separately
- 🔄 **Reusable** - Use same models in different controllers

### Our Project Structure:
```
📦 Models (Data) ←→ 🎮 Controllers (Logic) ←→ 🛣️ Routes (Endpoints)
     ↕                    ↕                        ↕
  Database           Business Logic            API Endpoints
```

This organization makes our Charity Donation Platform easy to understand, maintain, and expand! 🚀

## 📚 Quick Reference

### Common Patterns in Our Project:

**Creating Something:**
```
Route → Controller → Validate → Model.create() → Response
```

**Getting Something:**
```
Route → Auth Check → Controller → Model.findAll() → Response
```

**Updating Something:**
```
Route → Auth Check → Controller → Model.update() → Response
```

**Deleting Something:**
```
Route → Auth Check → Controller → Model.destroy() → Response
```

This MVC pattern keeps our code organized, secure, and easy to work with! 🎯
