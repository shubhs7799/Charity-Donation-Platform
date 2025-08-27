# 🎯 Charity Donation Platform

This full-featured Charity Donation Platform built using Node.js, Express, and PostgreSQL. Here it contains all the required functionalities of a complete charity donation system like User registration, User Login, Charity Management, Admin Controls, Donation Processing with Cashfree Payment Gateway, Email Notifications, Analytics Dashboard and etc...

## ✨ Features

- 🔐 **User Authentication** - JWT-based auth with role management (Admin, Charity, Donor)
- 🏢 **Charity Management** - Registration, approval, and profile management
- 💳 **Cashfree Payment Gateway** - Secure payment processing with multiple payment methods
- 📊 **Analytics Dashboard** - Comprehensive reporting and insights
- 📧 **Email Notifications** - Welcome, approval, and donation confirmations
- 🎨 **Responsive UI** - Clean, modern interface
- 🔒 **Security** - Input validation, SQL injection protection, JWT authentication

## 🚀 Setup

```bash
$ git clone <your-repo-url>
$ cd Charity-Donation-Platform
$ npm install
```

Duplicate `.env.example` as `.env` and fill in environment variables:

```env
PORT=3000
DATABASE_URL=postgres://user:pass@localhost:5432/charity_db
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345

# Cashfree Payment Gateway
CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key

# Optional Email Configuration
SENDGRID_API_KEY=SG.your_sendgrid_api_key
SENDER_EMAIL=noreply@charityplatform.com
```

Set up database:
```bash
# Create database
createdb charity_donation_platform

# Run migrations
npx sequelize-cli db:migrate
```

## 🏃 Run The Service

```bash
$ npm start
# or for development
$ npm run dev
```

Visit: http://localhost:3000

## 📚 API Endpoints

### Authentication Routes

#### Register User

**POST** | `/api/auth/signup`

| Key | Value | Description |
|-----|-------|-------------|
| name | John Doe | Full name |
| email | john@example.com | Email address |
| password | Password123 | Password (min 8 chars) |
| role | user | Role: admin, charity, user |

**For Charity Registration (Additional Fields):**
| Key | Value | Description |
|-----|-------|-------------|
| orgName | Help Foundation | Organization name |
| mission | Help children | Mission statement |
| location | New York | Location |
| goalAmount | 50000 | Fundraising goal |

#### Login User

**POST** | `/api/auth/login`

| Key | Value |
|-----|-------|
| email | john@example.com |
| password | Password123 |

#### Get Current User

**GET** | `/api/auth/me`

*Requires: Bearer Token*

#### Update Profile

**PUT** | `/api/auth/profile`

*Requires: Bearer Token*

| Key | Value | Description |
|-----|-------|-------------|
| name | Updated Name | New name |
| password | NewPassword123 | New password (optional) |

### Admin Routes

#### Get All Users

**GET** | `/api/admin/users`

*Requires: Admin Token*

#### Get All Charities

**GET** | `/api/admin/charities`

*Requires: Admin Token*

#### Approve Charity

**PUT** | `/api/admin/charities/{id}/approve`

*Requires: Admin Token*

#### Reject Charity

**PUT** | `/api/admin/charities/{id}/reject`

*Requires: Admin Token*

#### Delete User

**DELETE** | `/api/admin/users/{id}`

*Requires: Admin Token*

#### Get Platform Statistics

**GET** | `/api/admin/stats`

*Requires: Admin Token*

### Charity Routes

#### Get My Profile

**GET** | `/api/charity/me/profile`

*Requires: Charity Token*

#### Update My Profile

**PUT** | `/api/charity/me/profile`

*Requires: Charity Token*

| Key | Value | Description |
|-----|-------|-------------|
| orgName | Updated Foundation | Organization name |
| mission | Updated mission | Mission statement |
| location | Updated Location | Location |
| goalAmount | 75000 | Fundraising goal |
| impactReport | Our impact... | Impact report |

#### Get My Donations

**GET** | `/api/donations/charity/me`

*Requires: Charity Token*

### Donation Routes

#### Create Donation

**POST** | `/api/donations/create`

*Requires: User Token*

| Key | Value | Description |
|-----|-------|-------------|
| charityId | uuid | Charity ID |
| amount | 100.00 | Donation amount |
| message | Keep up the great work! | Optional message |

#### Process Payment

**POST** | `/api/donations/process-payment`

*Requires: User Token*

| Key | Value | Description |
|-----|-------|-------------|
| donationId | uuid | Donation ID |
| paymentMethod | cashfree | Payment method |

#### Get My Donations

**GET** | `/api/donations/user/me`

*Requires: User Token*

#### Get Donation by ID

**GET** | `/api/donations/{id}`

*Requires: Token*

#### Payment Webhook (Cashfree)

**POST** | `/api/donations/webhook/cashfree`

*Internal webhook for payment processing*

## 🎯 Payment Integration

### Cashfree Payment Flow

1. User selects charity and amount
2. Creates donation record
3. Initiates Cashfree payment session
4. User completes payment
5. Webhook confirms payment
6. Email confirmation sent
7. Donation marked as completed

### Mock Mode

If Cashfree credentials are not provided, the system runs in mock mode:
- Payments are simulated after 2 seconds
- All donations are marked as successful
- Perfect for development and testing

## 🧪 Testing

### Default Admin Account
- **Email:** admin@example.com
- **Password:** Admin@12345

### Testing Flow
1. **Admin Setup** - Login as admin, approve charities
2. **Charity Testing** - Register charity, wait for approval
3. **Donor Testing** - Register donor, make donations
4. **Payment Flow** - Complete payment via Cashfree

## 📁 Project Structure

```
Charity-Donation-Platform/
├── src/
│   ├── controllers/     # API controllers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic (Cashfree, Email)
│   ├── middleware/     # Auth & validation
│   ├── migrations/     # Database migrations
│   └── server.js       # Main server file
├── public/
│   ├── pages/          # HTML pages
│   ├── js/            # Frontend JavaScript
│   └── css/           # Stylesheets
└── README.md
```

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- SQL injection protection
- CORS configuration
- Helmet.js security headers
- Secure payment processing

## 🛠️ Technologies Used

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL, Sequelize ORM
- **Payment:** Cashfree Payment Gateway
- **Authentication:** JWT tokens
- **Email:** SendGrid
- **Frontend:** Vanilla JavaScript, CSS3

## 📧 Email Notifications

The platform sends emails for:
- User registration welcome
- Charity approval/rejection
- Donation confirmations with receipt details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

Copyright (c) 2025 Charity Donation Platform

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## 🆘 Support

If you encounter any issues:
1. Check the console logs for error messages
2. Verify database connection
3. Ensure all environment variables are set
4. Review Cashfree credentials and configuration
5. Test with mock mode first

## 🎉 Ready to Go!

Your Charity Donation Platform is now ready with Cashfree payment integration!

**For Development:**
- Use test Cashfree credentials or leave them empty for mock mode
- All features work without real payment processing

**For Production:**
- Set up real Cashfree account and credentials
- Configure SendGrid for email notifications
- Use production database

Visit http://localhost:3000 after starting the server to begin!

---

**Happy Coding! 🚀**
