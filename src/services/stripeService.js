// Only initialize Stripe if we have the secret key
let stripe = null;
if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key_here') {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}

class StripeService {
  constructor() {
    this.isEnabled = !!stripe;
  }

  // Create payment intent for donation
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    if (!this.isEnabled) {
      // Mock payment for testing without Stripe
      console.log(`💳 Mock payment created: $${amount} (Stripe not configured)`);
      return {
        clientSecret: 'pi_mock_client_secret_' + Date.now(),
        paymentIntentId: 'pi_mock_' + Date.now()
      };
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      };
    } catch (error) {
      console.error('Stripe payment intent creation failed:', error);
      throw new Error('Payment processing failed');
    }
  }

  // Verify payment intent status
  async verifyPaymentIntent(paymentIntentId) {
    if (!this.isEnabled) {
      // Mock successful payment for testing
      console.log(`✅ Mock payment verified: ${paymentIntentId}`);
      return {
        status: 'succeeded',
        amount: 25.00, // Mock amount
        metadata: {}
      };
    }

    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return {
        status: paymentIntent.status,
        amount: paymentIntent.amount / 100, // Convert back to dollars
        metadata: paymentIntent.metadata
      };
    } catch (error) {
      console.error('Stripe payment verification failed:', error);
      throw new Error('Payment verification failed');
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature) {
    if (!this.isEnabled) {
      console.log('📧 Mock webhook received (Stripe not configured)');
      return { type: 'payment_intent.succeeded', data: { object: { id: 'mock' } } };
    }

    try {
      return stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new Error('Invalid webhook signature');
    }
  }

  // Create customer for recurring donations (future use)
  async createCustomer(email, name) {
    if (!this.isEnabled) {
      console.log(`👤 Mock customer created: ${email}`);
      return { id: 'cus_mock_' + Date.now() };
    }

    try {
      const customer = await stripe.customers.create({
        email,
        name,
      });
      return customer;
    } catch (error) {
      console.error('Stripe customer creation failed:', error);
      throw new Error('Customer creation failed');
    }
  }
}

module.exports = new StripeService();
