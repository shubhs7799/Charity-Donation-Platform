const Razorpay = require('razorpay');

// Only initialize Razorpay if we have the credentials
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && 
    process.env.RAZORPAY_KEY_SECRET && 
    process.env.RAZORPAY_KEY_ID !== 'rzp_test_your_key_id_here') {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

class RazorpayService {
  constructor() {
    this.isEnabled = !!razorpay;
  }

  // Create order for donation
  async createOrder(amount, currency = 'INR', metadata = {}) {
    if (!this.isEnabled) {
      // Mock payment for testing without Razorpay
      console.log(`💳 Mock Razorpay order created: ₹${amount} (Razorpay not configured)`);
      return {
        id: 'order_mock_' + Date.now(),
        amount: amount * 100, // Razorpay uses paise
        currency,
        status: 'created'
      };
    }

    try {
      const options = {
        amount: amount * 100, // Convert to paise (smallest currency unit)
        currency,
        receipt: `receipt_${Date.now()}`,
        notes: metadata
      };

      const order = await razorpay.orders.create(options);
      console.log(`✅ Razorpay order created: ${order.id} for ₹${amount}`);
      
      return order;
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      throw new Error('Payment processing failed');
    }
  }

  // Verify payment signature
  verifyPaymentSignature(orderId, paymentId, signature) {
    if (!this.isEnabled) {
      console.log(`✅ Mock Razorpay payment verified: ${paymentId}`);
      return true;
    }

    try {
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      const isValid = expectedSignature === signature;
      console.log(`${isValid ? '✅' : '❌'} Razorpay signature verification: ${isValid}`);
      
      return isValid;
    } catch (error) {
      console.error('Razorpay signature verification failed:', error);
      return false;
    }
  }

  // Fetch payment details
  async getPayment(paymentId) {
    if (!this.isEnabled) {
      console.log(`💳 Mock Razorpay payment details: ${paymentId}`);
      return {
        id: paymentId,
        status: 'captured',
        amount: 2500, // Mock amount in paise
        currency: 'INR'
      };
    }

    try {
      const payment = await razorpay.payments.fetch(paymentId);
      console.log(`✅ Razorpay payment fetched: ${payment.id} - ${payment.status}`);
      
      return payment;
    } catch (error) {
      console.error('Razorpay payment fetch failed:', error);
      throw new Error('Payment verification failed');
    }
  }

  // Create customer (for future use)
  async createCustomer(name, email, contact) {
    if (!this.isEnabled) {
      console.log(`👤 Mock Razorpay customer created: ${email}`);
      return { id: 'cust_mock_' + Date.now() };
    }

    try {
      const customer = await razorpay.customers.create({
        name,
        email,
        contact
      });
      
      console.log(`✅ Razorpay customer created: ${customer.id}`);
      return customer;
    } catch (error) {
      console.error('Razorpay customer creation failed:', error);
      throw new Error('Customer creation failed');
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature, secret) {
    if (!this.isEnabled) {
      console.log('📧 Mock Razorpay webhook received');
      return true;
    }

    try {
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', secret || process.env.RAZORPAY_WEBHOOK_SECRET)
        .update(payload)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      console.error('Razorpay webhook verification failed:', error);
      return false;
    }
  }
}

module.exports = new RazorpayService();
