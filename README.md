# 🎯 Charity Donation Platform

A full-featured charity donation platform built with Node.js, Express, PostgreSQL, and mock payment integration. Perfect for testing and development without requiring real payment gateway credentials.

## ✨ Features

- 🔐 **User Authentication** - JWT-based auth with role management
- 👥 **Multi-Role System** - Admin, Charity, and Donor roles
- 🏢 **Charity Management** - Registration, approval, and profile management
- 💳 **Mock Payment System** - Simulated payments without real credentials
- 📊 **Analytics Dashboard** - Comprehensive reporting and insights
- 📧 **Email Notifications** - Welcome, approval, and donation confirmations
- 🎨 **Responsive UI** - Clean, modern interface
- 🔒 **Security** - Input validation, SQL injection protection

## 🎭 Mock Payment Mode

This platform runs in **Mock Payment Mode** by default, which means:

- ✅ **No Razorpay account needed** - Perfect for testing
- ✅ **No real money processed** - All payments are simulated
- ✅ **Full functionality** - Test all features safely
- ✅ **2-second payment simulation** - Realistic user experience
- ✅ **Console email logs** - See notifications without email service

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL database
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Charity-Donation-Platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   The `.env` file is already configured with mock payment credentials:
   ```env
   PORT=3000
   DATABASE_URL=postgres://user:pass@localhost:5432/charity_db
   JWT_SECRET=your_jwt_secret_here
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=Admin@12345
   
   # Mock Payment Configuration (No changes needed)
   RAZORPAY_KEY_ID=rzp_test_mock_key_for_development
   RAZORPAY_KEY_SECRET=mock_secret_for_development_testing
   RAZORPAY_WEBHOOK_SECRET=mock_webhook_secret_for_testing
   
   # Optional Email Configuration
   SENDGRID_API_KEY=SG.your_sendgrid_api_key
   SENDER_EMAIL=noreply@charityplatform.com
   ```

4. **Set up database**
   ```bash
   # Create database
   createdb charity_donation_platform
   
   # Run migrations
   npx sequelize-cli db:migrate
   ```

5. **Start the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

6. **Visit the application**
   - Main app: http://localhost:3000
   - Mock Payment Demo: http://localhost:3000/pages/mock-payment-demo.html

## 🧪 Testing the Platform

### Default Admin Account
- **Email:** admin@example.com
- **Password:** Admin@12345

### Testing Flow
1. **Admin Setup**
   - Login as admin
   - Review pending charity applications
   - Approve/reject charities

2. **Charity Testing**
   - Register as a charity
   - Wait for admin approval
   - Update profile and impact reports

3. **Donor Testing**
   - Register as a donor
   - Browse approved charities
   - Make mock donations (simulated payments)
   - View donation history and analytics

4. **Mock Payment Flow**
   - Select charity and amount
   - Click "Donate Now"
   - Mock payment processes for 2 seconds
   - Donation confirmed and recorded
   - Email notification logged to console

## 📁 Project Structure

```
Charity-Donation-Platform/
├── src/
│   ├── controllers/     # API controllers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── middleware/     # Auth & validation
│   ├── migrations/     # Database migrations
│   └── server.js       # Main server file
├── public/
│   ├── pages/          # HTML pages
│   ├── js/            # Frontend JavaScript
│   └── css/           # Stylesheets
├── API_DOCUMENTATION.md
└── README.md
```

## 🔄 Switching to Live Payments

When ready for production with real Razorpay integration:

1. **Get Razorpay Account**
   - Sign up at [razorpay.com](https://razorpay.com)
   - Complete business verification
   - Get API keys from dashboard

2. **Update Environment Variables**
   ```env
   RAZORPAY_KEY_ID=rzp_test_your_actual_key_id
   RAZORPAY_KEY_SECRET=your_actual_razorpay_secret
   RAZORPAY_WEBHOOK_SECRET=your_actual_webhook_secret
   ```

3. **Test with Razorpay Test Cards**
   - Use Razorpay's test card numbers
   - Verify payment flow

4. **Go Live**
   - Switch to live API keys
   - Update webhook URLs
   - Test with small amounts

## 📚 API Documentation

Comprehensive API documentation is available in `API_DOCUMENTATION.md` with:
- All endpoints and parameters
- Authentication requirements
- Request/response examples
- Role-based access control
- Mock payment integration details

## 🛠️ Development

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npx sequelize-cli db:migrate` - Run database migrations
- `npx sequelize-cli db:seed:all` - Run database seeders

### Key Technologies
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL, Sequelize ORM
- **Authentication:** JWT tokens
- **Payments:** Razorpay (with mock mode)
- **Email:** SendGrid (optional)
- **Frontend:** Vanilla JavaScript, CSS3

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- SQL injection protection
- CORS configuration
- Helmet.js security headers

## 📧 Email Notifications

The platform sends emails for:
- User registration welcome
- Charity approval/rejection
- Donation confirmations

**Development Mode:** Emails are logged to console
**Production Mode:** Configure SendGrid API key

## 🎯 Mock vs Live Mode Comparison

| Feature | Mock Mode | Live Mode |
|---------|-----------|-----------|
| Payment Processing | Simulated (2s delay) | Real Razorpay |
| Money Transfer | No real money | Actual transactions |
| Testing | Perfect for development | Production ready |
| Credentials Required | None | Razorpay account |
| Webhook Verification | Always passes | Real signature check |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues:

1. Check the console logs for error messages
2. Verify database connection
3. Ensure all environment variables are set
4. Review the API documentation
5. Test with the mock payment demo page

## 🎉 Ready to Go!

Your Charity Donation Platform is now ready for testing and development. The mock payment system allows you to explore all features without any external dependencies or real payment processing.

Visit http://localhost:3000/pages/mock-payment-demo.html after starting the server for a comprehensive testing guide!
