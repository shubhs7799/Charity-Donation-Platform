# 🛣️ API Routes Documentation

## Overview

This document provides a comprehensive guide to all API endpoints in the Charity Donation Platform. The API follows RESTful conventions with proper authentication and authorization mechanisms.

## 🏗️ API Structure

### Base URL
```
http://localhost:3000/api
```

### Route Organization
```
/api
├── /auth          🔐 Authentication & User Management
├── /admin         👑 Admin Operations (Admin Only)
├── /charities     🏢 Charity Management (Public + Protected)
├── /donations     💰 Donation Operations (Protected)
├── /user          👤 User Operations (User Only)
└── /config        ⚙️ Configuration Endpoints
```

## 🔐 Authentication System

### Authentication Types

| Type | Description | Header Required |
|------|-------------|-----------------|
| **Public** | No authentication needed | None |
| **Protected** | JWT token required | `Authorization: Bearer <token>` |
| **Role-Based** | Specific role required | `Authorization: Bearer <token>` |

### User Roles

| Role | Description | Access Level |
|------|-------------|--------------|
| `admin` | Platform administrator | Full system access |
| `charity` | Charity organization | Charity management + donations received |
| `user` | Regular donor | Make donations + view history |

### JWT Token Format
```javascript
// Header
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// Token Payload
{
  "id": "uuid-user-123",
  "email": "user@example.com",
  "role": "user",
  "iat": 1756288000,
  "exp": 1756893000
}
```

## 🔐 Authentication Routes (`/api/auth`)

### 📝 User Registration

**POST** `/api/auth/signup`

**Access:** Public ✅

**Description:** Register a new user (donor or charity)

**Request Body:**
```javascript
// For Regular User (Donor)
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "role": "user"
}

// For Charity Organization
{
  "name": "Help Foundation",
  "email": "help@foundation.org",
  "password": "Password123",
  "role": "charity",
  "orgName": "Help Children Foundation",
  "mission": "Helping underprivileged children get education",
  "location": "New York, USA",
  "goalAmount": 100000.00
}
```

**Success Response (201):**
```javascript
{
  "success": true,
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-123",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Responses:**
```javascript
// 400 - Validation Error
{
  "error": "Name, email, password, and role are required"
}

// 409 - User Already Exists
{
  "error": "User already exists"
}

// 500 - Server Error
{
  "error": "Internal server error"
}
```

### 🔑 User Login

**POST** `/api/auth/login`

**Access:** Public ✅

**Description:** Authenticate user and get JWT token

**Request Body:**
```javascript
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-123",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "charityProfile": null
  }
}
```

### 👤 Get Current User

**GET** `/api/auth/me`

**Access:** Protected 🔒

**Headers:** `Authorization: Bearer <token>`

**Success Response (200):**
```javascript
{
  "success": true,
  "user": {
    "id": "uuid-123",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "phone": "+1234567890",
    "address": "123 Main St, City"
  }
}
```

### ✏️ Update Profile

**PUT** `/api/auth/profile`

**Access:** Protected 🔒

**Request Body:**
```javascript
{
  "name": "John Updated",
  "phone": "+1987654321",
  "address": "456 New Street, New City",
  "password": "NewPassword123" // Optional
}
```

### 🔒 Change Password

**PUT** `/api/auth/change-password`

**Access:** Protected 🔒

**Request Body:**
```javascript
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456"
}
```

## 👑 Admin Routes (`/api/admin`)

**All admin routes require:** `requireAuth` + `requireRole('admin')`

### 📊 Get Admin Analytics

**GET** `/api/admin/analytics`

**Access:** Admin Only 👑

**Description:** Get comprehensive platform analytics

**Success Response (200):**
```javascript
{
  "success": true,
  "analytics": {
    "totalUsers": 150,
    "totalCharities": 25,
    "totalDonations": 500,
    "totalAmount": 125000.00,
    "pendingCharities": 5,
    "approvedCharities": 20,
    "rejectedCharities": 0,
    "donationsThisMonth": 45,
    "amountThisMonth": 12500.00,
    "topCharities": [
      {
        "id": "uuid-charity-1",
        "orgName": "Help Children Foundation",
        "totalDonations": 50,
        "totalAmount": 15000.00
      }
    ],
    "recentDonations": [
      {
        "id": "uuid-donation-1",
        "amount": 100.00,
        "donorName": "John Doe",
        "charityName": "Help Foundation",
        "createdAt": "2025-08-27T10:00:00.000Z"
      }
    ]
  }
}
```

### 📈 Get Donations by Charity

**GET** `/api/admin/analytics/donations-by-charity`

**Access:** Admin Only 👑

**Description:** Get donation statistics grouped by charity

**Success Response (200):**
```javascript
{
  "success": true,
  "data": [
    {
      "charityId": "uuid-charity-1",
      "orgName": "Help Children Foundation",
      "category": "education",
      "totalDonations": 50,
      "totalAmount": 15000.00,
      "averageDonation": 300.00,
      "lastDonation": "2025-08-27T09:30:00.000Z"
    },
    {
      "charityId": "uuid-charity-2",
      "orgName": "Animal Rescue Center",
      "category": "animals",
      "totalDonations": 35,
      "totalAmount": 8500.00,
      "averageDonation": 242.86,
      "lastDonation": "2025-08-26T15:20:00.000Z"
    }
  ]
}
```

### 🏢 Get All Charities

**GET** `/api/admin/charities`

**Access:** Admin Only 👑

**Description:** Get all charities with their status and details

**Query Parameters:**
- `status` (optional): Filter by status (`pending`, `approved`, `rejected`)
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `/api/admin/charities?status=pending&page=1&limit=5`

**Success Response (200):**
```javascript
{
  "success": true,
  "charities": [
    {
      "id": "uuid-charity-1",
      "orgName": "Help Children Foundation",
      "mission": "Helping underprivileged children get education",
      "location": "New York, USA",
      "goalAmount": 100000.00,
      "status": "pending",
      "category": "education",
      "createdAt": "2025-08-25T10:00:00.000Z",
      "user": {
        "id": "uuid-user-1",
        "name": "Foundation Admin",
        "email": "admin@helpfoundation.org"
      },
      "donationStats": {
        "totalDonations": 0,
        "totalAmount": 0.00
      }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 25,
    "itemsPerPage": 10
  }
}
```

### ✅ Approve Charity

**PATCH** `/api/admin/charities/:id/approve`

**Access:** Admin Only 👑

**Description:** Approve a pending charity application

**URL Parameters:**
- `id`: Charity ID (UUID)

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Charity approved successfully",
  "charity": {
    "id": "uuid-charity-1",
    "orgName": "Help Children Foundation",
    "status": "approved",
    "approvedAt": "2025-08-27T10:46:36.695Z"
  }
}
```

**Error Responses:**
```javascript
// 404 - Charity Not Found
{
  "error": "Charity not found"
}

// 400 - Already Approved
{
  "error": "Charity is already approved"
}
```

### ❌ Reject Charity

**PATCH** `/api/admin/charities/:id/reject`

**Access:** Admin Only 👑

**Description:** Reject a pending charity application

**URL Parameters:**
- `id`: Charity ID (UUID)

**Request Body (Optional):**
```javascript
{
  "reason": "Insufficient documentation provided"
}
```

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Charity rejected successfully",
  "charity": {
    "id": "uuid-charity-1",
    "orgName": "Help Children Foundation",
    "status": "rejected",
    "rejectedAt": "2025-08-27T10:46:36.695Z",
    "rejectionReason": "Insufficient documentation provided"
  }
}
```

### 👥 Get All Users

**GET** `/api/admin/users`

**Access:** Admin Only 👑

**Description:** Get all platform users with their details

**Query Parameters:**
- `role` (optional): Filter by role (`admin`, `charity`, `user`)
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `/api/admin/users?role=user&page=1&limit=20`

**Success Response (200):**
```javascript
{
  "success": true,
  "users": [
    {
      "id": "uuid-user-1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "phone": "+1234567890",
      "createdAt": "2025-08-20T10:00:00.000Z",
      "stats": {
        "totalDonations": 5,
        "totalAmount": 500.00,
        "lastDonation": "2025-08-26T15:30:00.000Z"
      }
    },
    {
      "id": "uuid-user-2",
      "name": "Help Foundation Admin",
      "email": "admin@helpfoundation.org",
      "role": "charity",
      "phone": "+1987654321",
      "createdAt": "2025-08-22T14:00:00.000Z",
      "charityProfile": {
        "id": "uuid-charity-1",
        "orgName": "Help Children Foundation",
        "status": "approved"
      },
      "stats": {
        "totalReceived": 15000.00,
        "totalDonors": 50
      }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 8,
    "totalItems": 150,
    "itemsPerPage": 20
  }
}
```

## 🔄 CRUD Operations Overview

### Standard HTTP Methods

| Method | Operation | Description | Example |
|--------|-----------|-------------|---------|
| `GET` | **Read** | Retrieve data | Get user profile |
| `POST` | **Create** | Create new resource | Register user |
| `PUT` | **Update** | Update entire resource | Update profile |
| `PATCH` | **Partial Update** | Update specific fields | Approve charity |
| `DELETE` | **Delete** | Remove resource | Delete user |

### Response Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| `200` | OK | Successful GET, PUT, PATCH |
| `201` | Created | Successful POST (resource created) |
| `400` | Bad Request | Validation errors, missing fields |
| `401` | Unauthorized | Invalid/missing authentication |
| `403` | Forbidden | Valid auth but insufficient permissions |
| `404` | Not Found | Resource doesn't exist |
| `409` | Conflict | Resource already exists (duplicate) |
| `500` | Internal Server Error | Server-side errors |

## 🛡️ Authentication Middleware

### requireAuth Middleware

**Purpose:** Validates JWT token and attaches user to request

**Usage Examples:**
```javascript
// Only authenticated users
router.get('/profile', requireAuth, getProfile);

// Only admin users
router.get('/admin/users', requireAuth, requireRole('admin'), getUsers);

// Only charity users
router.get('/charity/profile', requireAuth, requireRole('charity'), getCharityProfile);
```

## 🔒 Route Protection Levels

### Level 1: Public Routes ✅
- No authentication required
- Examples: Login, Signup, Public charity list

### Level 2: Protected Routes 🔒
- JWT token required
- Examples: Get profile, Update profile

### Level 3: Role-Based Routes 👑
- JWT token + specific role required
- Examples: Admin panel, Charity management

### Level 4: Owner-Only Routes 🔐
- JWT token + resource ownership verification
- Examples: Update own charity profile

---

*Continue reading for Charity Routes, Donation Routes, and User Routes...*

## 🏢 Charity Routes (`/api/charities`)

### Public Charity Endpoints (No Authentication Required)

#### 📋 Get All Approved Charities

**GET** `/api/charities`

**Access:** Public ✅

**Description:** Get list of all approved charities for donation

**Query Parameters:**
- `category` (optional): Filter by category
- `search` (optional): Search by organization name or mission
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `/api/charities?category=education&search=children&page=1&limit=5`

**Success Response (200):**
```javascript
{
  "success": true,
  "charities": [
    {
      "id": "uuid-charity-1",
      "orgName": "Help Children Foundation",
      "mission": "Helping underprivileged children get education",
      "location": "New York, USA",
      "goalAmount": 100000.00,
      "category": "education",
      "projects": "Building schools in rural areas",
      "impactReport": "Helped 500+ children get education",
      "donationStats": {
        "totalDonations": 50,
        "totalAmount": 15000.00,
        "donorCount": 35
      },
      "createdAt": "2025-08-20T10:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 25,
    "itemsPerPage": 10
  }
}
```

#### 📂 Get Charity Categories

**GET** `/api/charities/categories`

**Access:** Public ✅

**Description:** Get list of available charity categories

**Success Response (200):**
```javascript
{
  "success": true,
  "categories": [
    { "value": "education", "label": "Education", "count": 8 },
    { "value": "health", "label": "Health & Medical", "count": 6 },
    { "value": "environment", "label": "Environment", "count": 4 },
    { "value": "animals", "label": "Animal Welfare", "count": 3 },
    { "value": "poverty", "label": "Poverty Relief", "count": 5 },
    { "value": "disaster-relief", "label": "Disaster Relief", "count": 2 },
    { "value": "human-rights", "label": "Human Rights", "count": 3 },
    { "value": "arts-culture", "label": "Arts & Culture", "count": 2 },
    { "value": "other", "label": "Other", "count": 1 }
  ]
}
```

#### 🔍 Get Charity by ID

**GET** `/api/charities/:id`

**Access:** Public ✅

**Description:** Get detailed information about a specific charity

**URL Parameters:**
- `id`: Charity ID (UUID)

**Success Response (200):**
```javascript
{
  "success": true,
  "charity": {
    "id": "uuid-charity-1",
    "orgName": "Help Children Foundation",
    "mission": "Helping underprivileged children get education",
    "location": "New York, USA",
    "goalAmount": 100000.00,
    "category": "education",
    "projects": "Building schools in rural areas",
    "impactReport": "Helped 500+ children get education",
    "status": "approved",
    "user": {
      "name": "Foundation Admin",
      "email": "admin@helpfoundation.org"
    },
    "donationStats": {
      "totalDonations": 50,
      "totalAmount": 15000.00,
      "donorCount": 35,
      "averageDonation": 300.00,
      "lastDonation": "2025-08-26T15:30:00.000Z"
    },
    "recentDonations": [
      {
        "amount": 100.00,
        "donorName": "Anonymous",
        "message": "Keep up the great work!",
        "createdAt": "2025-08-26T15:30:00.000Z"
      }
    ],
    "createdAt": "2025-08-20T10:00:00.000Z"
  }
}
```

#### 📊 Get Charity Impact

**GET** `/api/charities/:id/impact`

**Access:** Public ✅

**Description:** Get impact statistics and reports for a charity

**Success Response (200):**
```javascript
{
  "success": true,
  "impact": {
    "charityId": "uuid-charity-1",
    "orgName": "Help Children Foundation",
    "impactReport": "Helped 500+ children get education",
    "projects": "Building schools in rural areas",
    "achievements": [
      "Built 5 schools in rural areas",
      "Provided education to 500+ children",
      "Trained 25 teachers",
      "Distributed 1000+ books"
    ],
    "financialTransparency": {
      "totalReceived": 15000.00,
      "programExpenses": 12000.00,
      "adminExpenses": 2000.00,
      "fundraisingExpenses": 1000.00,
      "programPercentage": 80.0
    }
  }
}
```

### Protected Charity Endpoints (Charity Role Required)

#### 👤 Get My Charity Profile

**GET** `/api/charities/me/profile`

**Access:** Charity Only 🏢

**Headers:** `Authorization: Bearer <token>`

**Description:** Get current charity's profile information

**Success Response (200):**
```javascript
{
  "success": true,
  "profile": {
    "id": "uuid-charity-1",
    "userId": "uuid-user-1",
    "orgName": "Help Children Foundation",
    "mission": "Helping underprivileged children get education",
    "location": "New York, USA",
    "goalAmount": 100000.00,
    "category": "education",
    "projects": "Building schools in rural areas",
    "impactReport": "Helped 500+ children get education",
    "status": "approved",
    "user": {
      "name": "Foundation Admin",
      "email": "admin@helpfoundation.org",
      "phone": "+1234567890"
    },
    "createdAt": "2025-08-20T10:00:00.000Z",
    "updatedAt": "2025-08-25T14:30:00.000Z"
  }
}
```

#### ✏️ Update My Charity Profile

**PUT** `/api/charities/me/profile`

**Access:** Charity Only 🏢

**Headers:** `Authorization: Bearer <token>`

**Description:** Update charity profile information

**Request Body:**
```javascript
{
  "orgName": "Updated Foundation Name",
  "mission": "Updated mission statement",
  "location": "Updated Location",
  "goalAmount": 150000.00,
  "category": "education",
  "projects": "Updated projects description"
}
```

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Profile updated successfully",
  "profile": {
    "id": "uuid-charity-1",
    "orgName": "Updated Foundation Name",
    "mission": "Updated mission statement",
    "location": "Updated Location",
    "goalAmount": 150000.00,
    "category": "education",
    "projects": "Updated projects description",
    "updatedAt": "2025-08-27T10:46:36.695Z"
  }
}
```

#### 📝 Update Impact Report

**PUT** `/api/charities/me/impact`

**Access:** Charity Only 🏢

**Headers:** `Authorization: Bearer <token>`

**Description:** Update charity's impact report and achievements

**Request Body:**
```javascript
{
  "impactReport": "Updated impact report with latest achievements",
  "projects": "Current ongoing projects description"
}
```

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Impact report updated successfully",
  "impactReport": "Updated impact report with latest achievements",
  "updatedAt": "2025-08-27T10:46:36.695Z"
}
```

#### 📊 Get My Charity Analytics

**GET** `/api/charities/me/analytics`

**Access:** Charity Only 🏢

**Headers:** `Authorization: Bearer <token>`

**Description:** Get detailed analytics for charity's donations

**Success Response (200):**
```javascript
{
  "success": true,
  "analytics": {
    "totalDonations": 50,
    "totalAmount": 15000.00,
    "donorCount": 35,
    "averageDonation": 300.00,
    "goalProgress": 15.0,
    "donationsThisMonth": 8,
    "amountThisMonth": 2400.00,
    "topDonors": [
      {
        "donorName": "John D.",
        "totalAmount": 500.00,
        "donationCount": 3
      }
    ],
    "donationsByMonth": [
      {
        "month": "2025-08",
        "count": 8,
        "amount": 2400.00
      },
      {
        "month": "2025-07",
        "count": 12,
        "amount": 3600.00
      }
    ],
    "recentDonations": [
      {
        "id": "uuid-donation-1",
        "amount": 100.00,
        "donorName": "Anonymous",
        "message": "Keep up the great work!",
        "createdAt": "2025-08-26T15:30:00.000Z"
      }
    ]
  }
}
```

## 💰 Donation Routes (`/api/donations`)

### Public Donation Endpoints

#### 🔍 Get Payment Status

**GET** `/api/donations/status/:orderId`

**Access:** Public ✅

**Description:** Get payment status for a donation order (used for payment redirects)

**URL Parameters:**
- `orderId`: Payment order ID

**Success Response (200):**
```javascript
{
  "success": true,
  "status": "SUCCESS",
  "donation": {
    "id": "uuid-donation-1",
    "amount": 100.00,
    "status": "completed",
    "charity": {
      "orgName": "Help Children Foundation"
    }
  },
  "payment": {
    "orderId": "donation_uuid-user-123_1756288000_abc123",
    "status": "SUCCESS",
    "amount": 100.00
  }
}
```

#### 🔗 Cashfree Webhook

**POST** `/api/donations/webhook/cashfree`

**Access:** Public ✅ (Internal webhook)

**Description:** Webhook endpoint for Cashfree payment notifications

**Content-Type:** `application/json` (raw body)

**Request Body:** (Cashfree webhook payload)

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

### Protected Donation Endpoints (User Role Required)

#### 💳 Create Payment Order

**POST** `/api/donations/create-order`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Create a new donation and payment order

**Request Body:**
```javascript
{
  "charityId": "uuid-charity-1",
  "amount": 100.00,
  "message": "Keep up the great work!" // Optional
}
```

**Success Response (201):**
```javascript
{
  "success": true,
  "message": "Payment order created successfully",
  "donation": {
    "id": "uuid-donation-1",
    "amount": 100.00,
    "charity": "Help Children Foundation",
    "status": "pending"
  },
  "payment": {
    "orderId": "donation_uuid-user-123_1756288000_abc123",
    "sessionId": "session_xyz789"
  }
}
```

**Error Responses:**
```javascript
// 400 - Invalid Input
{
  "error": "Charity ID and valid amount are required"
}

// 404 - Charity Not Found
{
  "error": "Charity not found or not approved"
}

// 400 - Pending Payment Exists
{
  "error": "You already have a pending payment. Please complete it first.",
  "orderId": "existing_order_id"
}
```

#### ✅ Verify Payment

**POST** `/api/donations/verify`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Verify payment status and update donation

**Request Body:**
```javascript
{
  "orderId": "donation_uuid-user-123_1756288000_abc123"
}
```

**Success Response (200):**
```javascript
{
  "success": true,
  "status": "SUCCESS",
  "donation": {
    "id": "uuid-donation-1",
    "amount": 100.00,
    "status": "completed",
    "charity": {
      "orgName": "Help Children Foundation"
    }
  }
}
```

#### 📋 Get My Donations

**GET** `/api/donations/me`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Get current user's donation history

**Query Parameters:**
- `status` (optional): Filter by status (`pending`, `completed`, `failed`)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Success Response (200):**
```javascript
{
  "success": true,
  "donations": [
    {
      "id": "uuid-donation-1",
      "amount": 100.00,
      "status": "completed",
      "message": "Keep up the great work!",
      "charity": {
        "id": "uuid-charity-1",
        "orgName": "Help Children Foundation",
        "category": "education"
      },
      "payment": {
        "orderId": "donation_uuid-user-123_1756288000_abc123",
        "status": "SUCCESS"
      },
      "createdAt": "2025-08-26T15:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 2,
    "totalItems": 15,
    "itemsPerPage": 10
  }
}
```

#### 📊 Get My Donation Summary

**GET** `/api/donations/me/summary`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Get summary statistics of user's donations

**Success Response (200):**
```javascript
{
  "success": true,
  "summary": {
    "totalDonations": 15,
    "totalAmount": 1500.00,
    "averageDonation": 100.00,
    "charitiesSupported": 5,
    "donationsThisMonth": 3,
    "amountThisMonth": 300.00,
    "favoriteCategory": "education",
    "firstDonation": "2025-07-15T10:00:00.000Z",
    "lastDonation": "2025-08-26T15:30:00.000Z",
    "donationsByCategory": [
      { "category": "education", "count": 8, "amount": 800.00 },
      { "category": "health", "count": 4, "amount": 400.00 },
      { "category": "animals", "count": 3, "amount": 300.00 }
    ],
    "donationsByMonth": [
      { "month": "2025-08", "count": 3, "amount": 300.00 },
      { "month": "2025-07", "count": 5, "amount": 500.00 }
    ]
  }
}
```

### Charity Donation Endpoints

#### 💰 Get My Received Donations

**GET** `/api/donations/charity/me`

**Access:** Charity Only 🏢

**Headers:** `Authorization: Bearer <token>`

**Description:** Get donations received by current charity

**Query Parameters:**
- `status` (optional): Filter by status
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Success Response (200):**
```javascript
{
  "success": true,
  "donations": [
    {
      "id": "uuid-donation-1",
      "amount": 100.00,
      "status": "completed",
      "message": "Keep up the great work!",
      "donor": {
        "name": "John D.", // Partial name for privacy
        "isAnonymous": false
      },
      "payment": {
        "orderId": "donation_uuid-user-123_1756288000_abc123",
        "status": "SUCCESS"
      },
      "createdAt": "2025-08-26T15:30:00.000Z"
    }
  ],
  "summary": {
    "totalDonations": 50,
    "totalAmount": 15000.00,
    "averageDonation": 300.00,
    "donorCount": 35
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

## 👤 User Routes (`/api/user`)

**All user routes require:** `requireAuth` + `requireRole('user')`

### 📊 User Dashboard

**GET** `/api/user/dashboard`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Get user dashboard data

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "User dashboard data",
  "dashboard": {
    "user": {
      "name": "John Doe",
      "email": "john@example.com",
      "memberSince": "2025-07-15T10:00:00.000Z"
    },
    "donationSummary": {
      "totalDonations": 15,
      "totalAmount": 1500.00,
      "charitiesSupported": 5
    },
    "recentActivity": [
      {
        "type": "donation",
        "amount": 100.00,
        "charity": "Help Children Foundation",
        "date": "2025-08-26T15:30:00.000Z"
      }
    ]
  }
}
```

### 💰 User Donations

**GET** `/api/user/donations`

**Access:** User Only 👤

**Headers:** `Authorization: Bearer <token>`

**Description:** Get user's donations (alternative endpoint)

**Success Response (200):**
```javascript
{
  "success": true,
  "message": "User donations data",
  "donations": [
    // Same format as /api/donations/me
  ]
}
```

## ⚙️ Configuration Routes

### 💳 Cashfree Configuration

**GET** `/api/config/cashfree`

**Access:** Public ✅

**Description:** Get Cashfree payment gateway configuration

**Success Response (200):**
```javascript
{
  "appId": "TEST_APP_ID", // or actual app ID in production
  "environment": "SANDBOX" // or "PRODUCTION"
}
```

## 🔍 Health Check

### ❤️ Health Status

**GET** `/health`

**Access:** Public ✅

**Description:** Check server health status

**Success Response (200):**
```javascript
{
  "status": "ok",
  "timestamp": "2025-08-27T10:46:36.695Z"
}
```

## 📊 Complete API Summary

### Route Statistics

| Route Group | Endpoints | Public | Protected | Admin | Charity | User |
|-------------|-----------|--------|-----------|-------|---------|------|
| **Auth** | 5 | 2 | 3 | 0 | 0 | 0 |
| **Admin** | 6 | 0 | 0 | 6 | 0 | 0 |
| **Charities** | 8 | 4 | 0 | 0 | 4 | 0 |
| **Donations** | 7 | 2 | 0 | 0 | 1 | 4 |
| **User** | 2 | 0 | 0 | 0 | 0 | 2 |
| **Config** | 1 | 1 | 0 | 0 | 0 | 0 |
| **Health** | 1 | 1 | 0 | 0 | 0 | 0 |
| **TOTAL** | **30** | **10** | **3** | **6** | **5** | **6** |

### HTTP Methods Used

| Method | Count | Usage |
|--------|-------|-------|
| `GET` | 18 | Read operations |
| `POST` | 6 | Create operations |
| `PUT` | 4 | Update operations |
| `PATCH` | 2 | Partial updates |
| `DELETE` | 0 | No delete operations |

### Authentication Distribution

| Access Level | Count | Percentage |
|--------------|-------|------------|
| Public | 10 | 33.3% |
| Admin Only | 6 | 20.0% |
| User Only | 6 | 20.0% |
| Charity Only | 5 | 16.7% |
| Protected (Any Role) | 3 | 10.0% |

## 🚀 Quick Start Guide

### 1. Authentication
```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
};
```

### 2. Making Donations
```javascript
// Create donation
const makeDonation = async (charityId, amount, message) => {
  const response = await fetch('/api/donations/create-order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ charityId, amount, message })
  });
  return await response.json();
};
```

### 3. Admin Operations
```javascript
// Approve charity (admin only)
const approveCharity = async (charityId) => {
  const response = await fetch(`/api/admin/charities/${charityId}/approve`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });
  return await response.json();
};
```

## 🏆 Best Practices

### 1. ✅ Always Include Authorization Header
```javascript
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`
};
```

### 2. ✅ Handle Different Response Status Codes
```javascript
if (response.status === 401) {
  // Redirect to login
  window.location.href = '/login.html';
} else if (response.status === 403) {
  // Show access denied message
  alert('Access denied');
}
```

### 3. ✅ Validate Input Before API Calls
```javascript
if (!charityId || !amount || amount <= 0) {
  alert('Please provide valid charity and amount');
  return;
}
```

### 4. ✅ Use Try-Catch for Error Handling
```javascript
try {
  const response = await fetch('/api/donations/create-order', options);
  const data = await response.json();
  // Handle success
} catch (error) {
  console.error('API Error:', error);
  // Handle error
}
```

---

**🎉 Your Charity Donation Platform API is now fully documented and ready to use!**

## 📚 References

- [REST API Design Best Practices](https://restfulapi.net/)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [JWT Authentication](https://jwt.io/introduction/)
- [Express.js Routing](https://expressjs.com/en/guide/routing.html)
