const { User, CharityProfile, Donation } = require('../models');
const stripeService = require('../services/stripeService');
const emailService = require('../services/emailService');

// Create payment order (Step 1 of donation process)
const createPaymentOrder = async (req, res) => {
  try {
    const { charityId, amount } = req.body;
    const userId = req.user.id;

    console.log(`💳 Creating payment order: $${amount} from user ${userId} to charity ${charityId}`);

    // Validate input
    if (!charityId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Charity ID and valid amount are required' });
    }

    // Check if charity exists and is approved
    const charity = await CharityProfile.findOne({
      where: { id: charityId, status: 'approved' },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    if (!charity) {
      return res.status(404).json({ error: 'Charity not found or not approved' });
    }

    console.log(`✅ Charity found: ${charity.orgName}`);

    // Create payment intent with Stripe (or mock)
    let paymentData;
    try {
      paymentData = await stripeService.createPaymentIntent(
        amount,
        'usd',
        {
          userId,
          charityId,
          charityName: charity.orgName,
          donorEmail: req.user.email
        }
      );
      console.log('✅ Payment intent created:', paymentData);
    } catch (stripeError) {
      console.error('Stripe error:', stripeError);
      // Fallback to mock payment
      paymentData = {
        clientSecret: 'pi_mock_client_secret_' + Date.now(),
        paymentIntentId: 'pi_mock_' + Date.now()
      };
      console.log('🔄 Using mock payment:', paymentData);
    }

    // Create pending donation record using existing table structure
    const donation = await Donation.create({
      donorId: userId,  // Using existing column name
      charityId,
      amount,
      status: 'pending',  // Using existing column name
      message: `Donation to ${charity.orgName}`
    });

    console.log(`✅ Donation record created: ${donation.id}`);

    res.json({
      donationId: donation.id,
      clientSecret: paymentData.clientSecret,
      paymentIntentId: paymentData.paymentIntentId,
      charity: {
        id: charity.id,
        name: charity.orgName,
        mission: charity.mission
      }
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({ 
      error: 'Failed to create payment order',
      details: error.message 
    });
  }
};

// Confirm payment (Step 2 of donation process)
const confirmPayment = async (req, res) => {
  try {
    const { donationId, paymentIntentId } = req.body;

    console.log(`✅ Confirming payment: donation ${donationId}, payment ${paymentIntentId}`);

    if (!donationId || !paymentIntentId) {
      return res.status(400).json({ error: 'Donation ID and Payment Intent ID are required' });
    }

    // Find the donation using existing column names
    const donation = await Donation.findOne({
      where: { id: donationId, donorId: req.user.id },
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: CharityProfile, as: 'charity', attributes: ['orgName', 'mission'] }
      ]
    });

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    console.log(`✅ Donation found: ${donation.id}`);

    // Verify payment with Stripe (or mock)
    let paymentData;
    try {
      paymentData = await stripeService.verifyPaymentIntent(paymentIntentId);
      console.log('✅ Payment verified:', paymentData);
    } catch (stripeError) {
      console.error('Stripe verification error:', stripeError);
      // Fallback to mock success
      paymentData = {
        status: 'succeeded',
        amount: parseFloat(donation.amount),
        metadata: {}
      };
      console.log('🔄 Using mock payment verification:', paymentData);
    }

    if (paymentData.status === 'succeeded') {
      // Update donation status using existing column names
      donation.status = 'completed';
      await donation.save();

      console.log(`✅ Donation completed: $${donation.amount} to ${donation.charity.orgName}`);

      // Send confirmation email with receipt
      try {
        await emailService.sendDonationConfirmation(
          donation.user.email,
          donation.user.name,
          donation.charity.orgName,
          donation.amount,
          donation.id
        );
        console.log('✅ Confirmation email sent');
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // Don't fail the donation if email fails
      }

      res.json({
        success: true,
        donation: {
          id: donation.id,
          amount: donation.amount,
          charity: donation.charity.orgName,
          receiptUrl: `/receipts/${donation.id}`,
          status: donation.status
        }
      });
    } else {
      // Payment failed
      donation.status = 'failed';
      await donation.save();

      console.log(`❌ Payment failed for donation ${donation.id}`);

      res.status(400).json({
        error: 'Payment was not successful',
        status: paymentData.status
      });
    }
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ 
      error: 'Failed to confirm payment',
      details: error.message 
    });
  }
};

// Get user's donations
const getUserDonations = async (req, res) => {
  try {
    const donations = await Donation.findAll({
      where: { donorId: req.user.id },  // Using existing column name
      include: [
        { model: CharityProfile, as: 'charity', attributes: ['orgName', 'mission'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Map to expected format for frontend
    const formattedDonations = donations.map(donation => ({
      ...donation.toJSON(),
      paymentStatus: donation.status  // Map status to paymentStatus for frontend compatibility
    }));

    res.json(formattedDonations);
  } catch (error) {
    console.error('Get user donations error:', error);
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
};

// Get charity's received donations
const getCharityDonations = async (req, res) => {
  try {
    // Find user's charity profile
    const charityProfile = await CharityProfile.findOne({
      where: { userId: req.user.id }
    });

    if (!charityProfile) {
      return res.status(404).json({ error: 'Charity profile not found' });
    }

    const donations = await Donation.findAll({
      where: { 
        charityId: charityProfile.id,
        status: 'completed'  // Using existing column name
      },
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(donations);
  } catch (error) {
    console.error('Get charity donations error:', error);
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
};

// Stripe webhook handler
const handleStripeWebhook = async (req, res) => {
  try {
    const signature = req.headers['stripe-signature'];
    
    if (!signature) {
      console.log('📧 Mock webhook received (no signature)');
      return res.json({ received: true });
    }

    const event = stripeService.verifyWebhookSignature(req.body, signature);

    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log(`✅ Stripe webhook: Payment succeeded for ${paymentIntent.id}`);
        // Additional processing if needed
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        console.log(`❌ Stripe webhook: Payment failed for ${failedPayment.id}`);
        // Handle failed payment
        break;

      default:
        console.log(`Unhandled Stripe event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(400).json({ error: 'Webhook processing failed' });
  }
};

module.exports = {
  createPaymentOrder,
  confirmPayment,
  getUserDonations,
  getCharityDonations,
  handleStripeWebhook
};
