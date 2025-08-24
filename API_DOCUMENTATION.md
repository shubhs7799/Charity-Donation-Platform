# Node.js Charity Donation Platform API

This full Charity Donation Platform API built using Express and PostgreSQL. Here it contains all the required functionalities of a full-fledged charity platform like User registration, User Login, Charity management, Donation processing with Razorpay, Analytics, Email notifications and etc...

## Setup

```bash
$ git clone <your-repo-url>
$ cd Charity-Donation-Platform
$ npm install
```

Duplicate `.env.example` as `.env` and fill in environment variables

## Run The Service

```bash
$ npm start
# or for development
$ npm run dev
```

## API Endpoints

### Authentication Routes

**Create User**

`POST | /api/auth/signup`

| Key      | Value                |
|----------|---------------------|
| name     | John Doe            |
| email    | john@example.com    |
| password | SecurePass123       |
| role     | user                |

**Login User**

`POST | /api/auth/login`

| Key      | Value                |
|----------|---------------------|
| email    | john@example.com    |
| password | SecurePass123       |

**Get Current User**

`GET | /api/auth/me`

*Requires Authentication Header: `Authorization: Bearer {token}`*

**Update Profile**

`PUT | /api/auth/profile`

*Requires Authentication Header: `Authorization: Bearer {token}`*

| Key     | Value                    |
|---------|--------------------------|
| name    | John Doe Updated         |
| phone   | +1 (555) 123-4567       |
| address | 123 Main St, City, State |

**Change Password**

`PUT | /api/auth/change-password`

*Requires Authentication Header: `Authorization: Bearer {token}`*

| Key             | Value         |
|-----------------|---------------|
| currentPassword | OldPass123    |
| newPassword     | NewPass123    |

---

### Admin Routes

*All admin routes require Authentication and Admin role*

**Get Admin Analytics**

`GET | /api/admin/analytics`

**Get Donations by Charity**

`GET | /api/admin/analytics/donations-by-charity`

**Get All Charities**

`GET | /api/admin/charities`

Query Parameters:
- `status` (optional): pending, approved, rejected

**Get Single Charity**

`GET | /api/admin/charities/{id}`

**Approve Charity**

`PATCH | /api/admin/charities/{id}/approve`

**Reject Charity**

`PATCH | /api/admin/charities/{id}/reject`

**Get All Users**

`GET | /api/admin/users`

---

### Charity Routes

**Get Approved Charities** *(Public)*

`GET | /api/charities`

Query Parameters:
- `category` (optional): Filter by category
- `search` (optional): Search by name

**Get Charity Categories** *(Public)*

`GET | /api/charities/categories`

**Get Single Charity** *(Public)*

`GET | /api/charities/{id}`

**Get Charity Impact** *(Public)*

`GET | /api/charities/{id}/impact`

**Get My Profile** *(Charity Role Required)*

`GET | /api/charities/me/profile`

**Update My Profile** *(Charity Role Required)*

`PUT | /api/charities/me/profile`

| Key         | Value                           |
|-------------|---------------------------------|
| orgName     | Save the Children International |
| description | Helping children worldwide      |
| category    | children                        |
| website     | https://savechildren.org       |

**Update Impact Report** *(Charity Role Required)*

`PUT | /api/charities/me/impact`

| Key          | Value                                    |
|--------------|------------------------------------------|
| impactReport | We've helped 15,000 children this year |

**Get My Analytics** *(Charity Role Required)*

`GET | /api/charities/me/analytics`

---

### Donation Routes

**Create Payment Order** *(User Role Required)*

`POST | /api/donations/create-order`

| Key       | Value |
|-----------|-------|
| charityId | uuid  |
| amount    | 1000  |

**Confirm Payment** *(User Role Required)*

`POST | /api/donations/confirm`

```json
{
  "donationId": "uuid",
  "razorpayPaymentId": "pay_razorpay_id",
  "razorpayOrderId": "order_razorpay_id",
  "razorpaySignature": "signature_hash"
}
```

**Get My Donations** *(User Role Required)*

`GET | /api/donations/me`

**Get My Donation Summary** *(User Role Required)*

`GET | /api/donations/me/summary`

**Get Charity Donations** *(Charity Role Required)*

`GET | /api/donations/charity/me`

**Razorpay Webhook** *(Public)*

`POST | /api/donations/webhook/razorpay`

*Requires `X-Razorpay-Signature` header*

---

### User Routes

*All user routes require Authentication and User role*

**Get User Dashboard**

`GET | /api/user/dashboard`

**Get User Donations**

`GET | /api/user/donations`

---

### Configuration Routes

**Get Razorpay Config** *(Public)*

`GET | /api/config/razorpay`

**Health Check** *(Public)*

`GET | /health`

---

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Roles

- **admin**: Full platform access, charity approval, analytics
- **charity**: Charity profile management, donation tracking  
- **user**: Make donations, view donation history

## Default Admin Account

| Key      | Value              |
|----------|--------------------|
| email    | admin@example.com  |
| password | Admin@12345        |

## Environment Variables

```env
PORT=3000
DATABASE_URL=postgres://user:pass@localhost:5432/charity_db
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345

# Mock Payment Configuration (No real credentials needed)
RAZORPAY_KEY_ID=rzp_test_mock_key_for_development
RAZORPAY_KEY_SECRET=mock_secret_for_development_testing
RAZORPAY_WEBHOOK_SECRET=mock_webhook_secret_for_testing

# Email Configuration (Optional - uses console logs if not configured)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
SENDER_EMAIL=noreply@charityplatform.com
```

## Payment Integration

The platform supports both **Mock Mode** and **Live Razorpay** integration:

### Mock Mode (Default)
When using mock credentials, the platform simulates payment processing:

1. Create Order: `/api/donations/create-order` - Returns mock order ID
2. Process Payment: Frontend simulates 2-second payment processing
3. Confirm Payment: `/api/donations/confirm` - Always succeeds with mock data
4. Webhook: `/api/donations/webhook/razorpay` - Accepts mock webhooks

**Mock Payment Flow:**
- No real money is processed
- All payments appear as "successful" after 2 seconds
- Perfect for testing and development
- No Razorpay account required

### Live Razorpay Mode
To enable real payments, replace mock credentials with actual Razorpay API keys:

```env
RAZORPAY_KEY_ID=rzp_test_your_actual_key_id
RAZORPAY_KEY_SECRET=your_actual_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_actual_webhook_secret
```

## Mock Payment Demo

Visit `/pages/mock-payment-demo.html` for a comprehensive guide on testing the mock payment system.

## Email Notifications

Email notifications are sent for:
- User registration (welcome email)
- Charity approval/rejection  
- Donation confirmations

*Note: Currently using console logging for development. Configure SendGrid API key for production.*

## Testing the API

**Health Check**
```bash
curl http://localhost:3000/health
```

**Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@12345"}'
```

**Get Analytics** *(with token)*
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/admin/analytics
```

## Response Format

All API responses follow this structure:

```json
{
  "success": true/false,
  "data": {...},
  "message": "Response message",
  "error": "Error details (if any)"
}
```

## Error Codes

- **400**: Bad Request
- **401**: Unauthorized  
- **403**: Forbidden
- **404**: Not Found
- **500**: Internal Server Error

## Author

Your Name

## License

Copyright (c) 2024 Charity Donation Platform

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
