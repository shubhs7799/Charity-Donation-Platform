# 🔧 Express Middlewares Documentation

## Overview

This document provides a comprehensive analysis of all Express middlewares used in the Charity Donation Platform. Middlewares are functions that execute during the request-response cycle, processing requests before they reach the final route handler.

## 🎯 What are Express Middlewares?

Express middlewares are functions that have access to:
- **Request object (req)** - Contains data about the HTTP request
- **Response object (res)** - Used to send HTTP response
- **Next function (next)** - Passes control to the next middleware

```javascript
// Basic middleware structure
const middleware = (req, res, next) => {
  // Process request
  console.log('Processing request...');
  
  // Modify request/response
  req.customProperty = 'value';
  
  // Continue to next middleware
  next();
};
```

## 📋 Middleware Stack in Our Project

### Middleware Execution Order
```
1. CORS Middleware (cors)
2. HTTP Logger (morgan)
3. Raw Body Parser (express.raw) - for webhooks
4. JSON Body Parser (express.json)
5. URL Encoded Parser (express.urlencoded)
6. Static File Serving (express.static)
7. Custom Authentication (requireAuth)
8. Role-based Authorization (requireRole)
9. Route Handlers
10. Error Handling Middleware (implicit)
```

## 🔧 Built-in Express Middlewares

### 1. express.json()

**Purpose:** Parses incoming JSON payloads and makes them available in `req.body`

```javascript
app.use(express.json());
```

**What it does:**
- Parses JSON data from request body
- Converts JSON string to JavaScript object
- Makes parsed data available as `req.body`
- Sets `Content-Type: application/json` header requirement

**Example Request:**
```javascript
// Client sends:
fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'user@example.com', password: 'password' })
});

// Server receives:
app.post('/api/auth/login', (req, res) => {
  console.log(req.body); // { email: 'user@example.com', password: 'password' }
});
```

**Why we need it:**
- ✅ API endpoints receive JSON data from frontend
- ✅ User registration, login, donation forms send JSON
- ✅ Without it, `req.body` would be undefined
- ✅ Essential for REST API functionality

### 2. express.urlencoded({ extended: true })

**Purpose:** Parses URL-encoded form data

```javascript
app.use(express.urlencoded({ extended: true }));
```

**What it does:**
- Parses `application/x-www-form-urlencoded` data
- Handles HTML form submissions
- `extended: true` allows rich objects and arrays

**Example:**
```html
<!-- HTML form -->
<form method="POST" action="/api/auth/login">
  <input name="email" value="user@example.com">
  <input name="password" value="password">
  <button type="submit">Login</button>
</form>
```

```javascript
// Server receives:
app.post('/api/auth/login', (req, res) => {
  console.log(req.body); // { email: 'user@example.com', password: 'password' }
});
```

### 3. express.raw({ type: 'application/json' })

**Purpose:** Parses raw request body for webhook endpoints

```javascript
app.use('/api/donations/webhook', express.raw({ type: 'application/json' }));
```

**What it does:**
- Preserves raw body data as Buffer
- Used specifically for Cashfree webhooks
- Applied only to webhook routes
- Prevents JSON parsing for webhook verification

**Why we need it:**
- ✅ Cashfree webhooks require raw body for signature verification
- ✅ Payment gateway security requires exact payload
- ✅ Prevents JSON parsing that could alter webhook data

### 4. express.static()

**Purpose:** Serves static files (HTML, CSS, JS, images)

```javascript
app.use(express.static(path.join(__dirname, '../public')));
```

**What it does:**
- Serves files from `/public` directory
- Maps URLs to file system paths
- Handles caching headers automatically
- Serves frontend assets

**File Structure:**
```
public/
├── pages/
│   ├── login.html
│   ├── signup.html
│   └── donor.html
├── css/
│   └── styles.css
├── js/
│   ├── auth.js
│   └── donor.js
└── images/
    └── logo.png
```

**URL Mapping:**
- `http://localhost:3000/pages/login.html` → `/public/pages/login.html`
- `http://localhost:3000/css/styles.css` → `/public/css/styles.css`
- `http://localhost:3000/js/auth.js` → `/public/js/auth.js`

## 📦 Third-Party Middlewares

### 1. CORS (Cross-Origin Resource Sharing)

**Package:** `cors`
**Installation:** `npm install cors`

```javascript
const cors = require('cors');
app.use(cors());
```

**Purpose:** Enables cross-origin requests from frontend to backend

**What it does:**
- Adds CORS headers to responses
- Allows frontend (different port/domain) to access API
- Prevents browser CORS policy errors
- Enables AJAX requests from web pages

**Headers Added:**
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

**Why we need CORS:**
- ✅ Frontend runs on different port (3000) than API
- ✅ Browser blocks cross-origin requests by default
- ✅ Without CORS, AJAX calls would fail
- ✅ Essential for Single Page Applications (SPA)

**Example Problem Without CORS:**
```javascript
// Frontend (http://localhost:3000) trying to call API
fetch('http://localhost:3001/api/auth/login', {...})
// Browser Error: "CORS policy: No 'Access-Control-Allow-Origin' header"
```

**Solution With CORS:**
```javascript
// CORS middleware adds proper headers
app.use(cors());
// Now frontend can successfully call API endpoints
```

### 2. Morgan (HTTP Request Logger)

**Package:** `morgan`
**Installation:** `npm install morgan`

```javascript
const morgan = require('morgan');
app.use(morgan('dev'));
```

**Purpose:** Logs HTTP requests for debugging and monitoring

**What it does:**
- Logs every HTTP request to console
- Shows method, URL, status code, response time
- Helps debug API calls and performance
- Provides audit trail of requests

**Log Format ('dev'):**
```
GET /api/auth/me 200 45.123 ms - 156
POST /api/auth/login 401 12.456 ms - 41
POST /api/donations/create 201 234.567 ms - 89
```

**Log Components:**
- `GET` - HTTP method
- `/api/auth/me` - Request URL
- `200` - HTTP status code
- `45.123 ms` - Response time
- `156` - Response size in bytes

**Why we need Morgan:**
- ✅ Debug API endpoint issues
- ✅ Monitor application performance
- ✅ Track user activity patterns
- ✅ Identify slow endpoints
- ✅ Security monitoring (failed login attempts)

**Different Log Formats:**
```javascript
app.use(morgan('combined')); // Apache combined log format
app.use(morgan('common'));   // Apache common log format
app.use(morgan('short'));    // Shorter than default
app.use(morgan('tiny'));     // Minimal output
```

### 3. Helmet (Security Headers)

**Package:** `helmet`
**Installation:** `npm install helmet`

```javascript
const helmet = require('helmet');
app.use(helmet());
```

**Purpose:** Sets various HTTP security headers

**Security Headers Added:**
```
Content-Security-Policy: default-src 'self'
X-DNS-Prefetch-Control: off
X-Frame-Options: SAMEORIGIN
X-Download-Options: noopen
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
```

**Security Benefits:**
- ✅ Prevents XSS attacks
- ✅ Prevents clickjacking
- ✅ Prevents MIME type sniffing
- ✅ Controls resource loading
- ✅ Enhances overall security posture

**Note:** Currently installed but not actively used in server.js. Should be added:
```javascript
const helmet = require('helmet');
app.use(helmet());
```

## 🔐 Custom Authentication Middlewares

### 1. requireAuth Middleware

**File:** `src/middleware/auth.js`

```javascript
const requireAuth = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findByPk(decoded.id, {
      include: [{
        model: CharityProfile,
        as: 'charityProfile',
        required: false
      }]
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token.' });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};
```

**Purpose:** Validates JWT tokens and authenticates users

**What it does:**
- Extracts JWT token from `Authorization` header
- Verifies token signature and expiration
- Fetches user data from database
- Attaches user object to `req.user`
- Blocks access if token is invalid

**Usage:**
```javascript
// Protect routes that require authentication
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user }); // req.user available here
});

app.post('/api/donations/create', requireAuth, (req, res) => {
  const userId = req.user.id; // Access authenticated user ID
});
```

**Token Format:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Error Responses:**
```javascript
// No token provided
{ error: 'Access denied. No token provided.' } // 401

// Invalid/expired token
{ error: 'Invalid token.' } // 401

// User not found
{ error: 'Invalid token.' } // 401
```

### 2. requireRole Middleware

```javascript
const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: `Access denied. ${role} role required.` });
    }
    next();
  };
};
```

**Purpose:** Enforces role-based access control

**What it does:**
- Checks if authenticated user has required role
- Returns 403 Forbidden if role doesn't match
- Works as a higher-order function (returns middleware)

**Usage:**
```javascript
// Admin-only routes
app.get('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
  // Only admin users can access this
});

// Charity-only routes
app.get('/api/charity/me/profile', requireAuth, requireRole('charity'), (req, res) => {
  // Only charity users can access this
});

// User-only routes (donors)
app.post('/api/donations/create', requireAuth, requireRole('user'), (req, res) => {
  // Only regular users (donors) can create donations
});
```

**Role Hierarchy:**
- `admin` - Full system access
- `charity` - Charity management access
- `user` - Donor functionality access

## ❌ Error Handling Middleware

### Implicit Error Handling

Express provides built-in error handling, but we can enhance it:

```javascript
// Custom error handling middleware (should be added)
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => e.message);
    return res.status(400).json({ error: 'Validation error', details: errors });
  }

  // Sequelize unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  // Default error
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

// Add at the end of middleware stack
app.use(errorHandler);
```

### Current Error Handling Pattern

Currently, errors are handled in individual route handlers:

```javascript
// Example from auth controller
const login = async (req, res) => {
  try {
    // Login logic
    res.json({ success: true, token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
```

## 🔄 Middleware Flow Example

### Complete Request Flow

```
1. Client Request: POST /api/donations/create
   Headers: { Authorization: 'Bearer token123', Content-Type: 'application/json' }
   Body: { charityId: 'uuid', amount: 100 }

2. CORS Middleware
   ✅ Adds CORS headers
   ✅ Allows cross-origin request

3. Morgan Middleware
   ✅ Logs: POST /api/donations/create

4. express.json() Middleware
   ✅ Parses JSON body
   ✅ Sets req.body = { charityId: 'uuid', amount: 100 }

5. Route Matching
   ✅ Matches: app.use('/api/donations', donationRoutes)

6. requireAuth Middleware
   ✅ Extracts token from Authorization header
   ✅ Verifies JWT token
   ✅ Fetches user from database
   ✅ Sets req.user = { id: 'user-uuid', role: 'user', ... }

7. Route Handler
   ✅ Accesses req.user.id and req.body
   ✅ Creates donation record
   ✅ Returns response

8. Response sent to client
```

## 🎯 Why Each Middleware is Essential

### CORS - Cross-Origin Resource Sharing
**Problem:** Browser blocks API calls from different origins
**Solution:** CORS headers allow cross-origin requests
**Impact:** Without it, frontend cannot communicate with backend

### Morgan - HTTP Logging
**Problem:** No visibility into API requests and performance
**Solution:** Logs all HTTP requests with timing information
**Impact:** Essential for debugging and monitoring

### express.json() - JSON Body Parsing
**Problem:** Cannot access JSON data sent by clients
**Solution:** Parses JSON and makes it available as req.body
**Impact:** Without it, API endpoints cannot process JSON data

### express.urlencoded() - Form Data Parsing
**Problem:** Cannot process HTML form submissions
**Solution:** Parses form data and makes it available as req.body
**Impact:** Enables traditional form handling

### express.raw() - Raw Body for Webhooks
**Problem:** Webhook signature verification requires raw body
**Solution:** Preserves original request body as Buffer
**Impact:** Essential for secure webhook processing

### requireAuth - Authentication
**Problem:** No way to verify user identity
**Solution:** Validates JWT tokens and identifies users
**Impact:** Secures API endpoints and enables user-specific operations

### requireRole - Authorization
**Problem:** All authenticated users have same access level
**Solution:** Enforces role-based permissions
**Impact:** Implements proper access control (admin, charity, user)

## 🚀 Performance Considerations

### Middleware Order Matters
```javascript
// ✅ GOOD - Fast middlewares first
app.use(cors());           // Fast - just adds headers
app.use(morgan('dev'));    // Fast - just logs
app.use(express.json());   // Medium - parses body
app.use(requireAuth);      // Slow - database query

// ❌ BAD - Slow middlewares first
app.use(requireAuth);      // Slow - runs for all requests
app.use(cors());           // Fast - but runs after slow middleware
```

### Conditional Middleware
```javascript
// Only apply auth middleware to protected routes
app.use('/api/public', publicRoutes);        // No auth required
app.use('/api/protected', requireAuth, protectedRoutes); // Auth required
```

### Middleware Caching
```javascript
// Cache user data to avoid repeated database queries
const userCache = new Map();

const requireAuthWithCache = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (userCache.has(token)) {
    req.user = userCache.get(token);
    return next();
  }
  
  // Fetch from database and cache
  const user = await User.findByPk(decoded.id);
  userCache.set(token, user);
  req.user = user;
  next();
};
```

## 🔒 Security Best Practices

### 1. Input Validation Middleware
```javascript
const validateDonation = (req, res, next) => {
  const { charityId, amount } = req.body;
  
  if (!charityId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid donation data' });
  }
  
  next();
};

app.post('/api/donations/create', requireAuth, validateDonation, createDonation);
```

### 2. Rate Limiting Middleware
```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again later'
});

app.post('/api/auth/login', loginLimiter, login);
```

### 3. Request Size Limiting
```javascript
app.use(express.json({ limit: '10mb' })); // Limit JSON payload size
app.use(express.urlencoded({ limit: '10mb', extended: true }));
```

## 📊 Monitoring and Debugging

### Enhanced Logging Middleware
```javascript
const detailedLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
    
    if (req.user) {
      console.log(`User: ${req.user.email} (${req.user.role})`);
    }
    
    if (req.body && Object.keys(req.body).length > 0) {
      console.log('Body:', JSON.stringify(req.body, null, 2));
    }
  });
  
  next();
};
```

### Error Tracking Middleware
```javascript
const errorTracker = (err, req, res, next) => {
  // Log error details
  console.error('Error Details:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    user: req.user?.email,
    timestamp: new Date().toISOString()
  });
  
  // Send to error tracking service (e.g., Sentry)
  // Sentry.captureException(err);
  
  next(err);
};
```

## 🏆 Recommended Improvements

### 1. Add Helmet for Security
```javascript
const helmet = require('helmet');
app.use(helmet());
```

### 2. Add Compression
```javascript
const compression = require('compression');
app.use(compression());
```

### 3. Add Request ID Tracking
```javascript
const { v4: uuidv4 } = require('uuid');

const requestId = (req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
};
```

### 4. Add Global Error Handler
```javascript
const globalErrorHandler = (err, req, res, next) => {
  const errorId = uuidv4();
  
  console.error(`Error ${errorId}:`, {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    user: req.user?.email
  });
  
  res.status(500).json({
    error: 'Internal server error',
    errorId: errorId,
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

app.use(globalErrorHandler);
```

## 🎯 Conclusion

The Charity Donation Platform uses a comprehensive middleware stack that provides:

- ✅ **Security** - CORS, authentication, authorization
- ✅ **Functionality** - JSON parsing, static file serving
- ✅ **Monitoring** - HTTP request logging
- ✅ **Error Handling** - Graceful error responses
- ✅ **Performance** - Efficient middleware ordering

The middleware architecture ensures secure, monitored, and maintainable API endpoints while providing excellent developer experience through detailed logging and proper error handling.

## 📚 References

- [Express.js Middleware Documentation](https://expressjs.com/en/guide/using-middleware.html)
- [CORS Documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [JWT Authentication Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
