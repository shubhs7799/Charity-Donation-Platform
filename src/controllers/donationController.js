const { User, CharityProfile, Donation, Payment } = require('../models');
const { createOrder, fetchPaymentStatus } = require('../services/cashfreeService');
const db = require('../models');
const { sequelize } = db;

// Create payment order (Step 1 of donation process)
const createPaymentOrder = async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const { charityId, amount } = req.body;
        const userId = req.user.id;

        console.log(`💳 Creating donation order: ₹${amount} from user ${userId} to charity ${charityId}`);

        // Validate input
        if (!charityId || !amount || amount <= 0) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Charity ID and valid amount are required' });
        }

        // Get user within transaction to ensure data consistency
        const user = await User.findByPk(userId, { transaction });
        
        if (!user) {
            await transaction.rollback();
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if charity exists and is approved
        const charity = await CharityProfile.findOne({
            where: { id: charityId, status: 'approved' },
            include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
            transaction
        });

        if (!charity) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Charity not found or not approved' });
        }

        console.log(`✅ Charity found: ${charity.orgName}`);

        // Check for existing pending payment for this user
        const existingPayment = await Payment.findOne({
            where: {
                userId: userId,
                status: 'PENDING'
            },
            transaction
        });

        if (existingPayment) {
            await transaction.rollback();
            return res.status(400).json({ 
                error: 'You already have a pending payment. Please complete or cancel it first.',
                orderId: existingPayment.orderId
            });
        }

        // Create donation record with pending status
        const donation = await Donation.create({
            donorId: userId,
            charityId,
            amount,
            status: 'pending',
            message: `Donation to ${charity.orgName}`
        }, { transaction });

        console.log(`✅ Donation record created: ${donation.id}`);

        await transaction.commit();

        // Generate unique order ID
        const orderId = `donation_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const customerId = `customer_${userId}`;
        
        // Ensure valid phone number (10 digits for Indian numbers)
        let customerPhone = "9999999999"; // Default fallback
        if (user.phone) {
            // Clean and validate phone number
            const cleanPhone = user.phone.toString().replace(/\D/g, ''); // Remove non-digits
            if (cleanPhone.length >= 10 && cleanPhone.length <= 12) {
                customerPhone = cleanPhone.slice(-10); // Take last 10 digits
            }
        }
        
        console.log(`📱 Using phone number: ${customerPhone} for user ${userId}`);

        // Create order (this will handle its own transaction)
        const paymentSessionId = await createOrder(
            amount,
            'INR',
            orderId,
            customerId,
            customerPhone,
            userId,
            charityId,
            donation.id
        );

        res.status(200).json({
            success: true,
            paymentSessionId,
            orderId,
            amount,
            donationId: donation.id,
            charity: {
                id: charity.id,
                name: charity.orgName,
                mission: charity.mission
            },
            message: 'Payment order created successfully'
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        console.error('Error in createPaymentOrder:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to create payment order',
            details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

// Get payment status (for redirects from Cashfree)
const getPaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        if (!orderId) {
            return res.redirect('/pages/donor.html?payment=error&message=Invalid order ID');
        }

        console.log(`Processing payment status for order: ${orderId}`);
        
        // Fetch payment status (this will handle its own transaction)
        const status = await fetchPaymentStatus(orderId);
        
        // Redirect based on status
        switch (status) {
            case 'SUCCESS':
                res.redirect('/pages/donor.html?payment=success&message=Payment completed successfully');
                break;
            case 'FAILED':
                res.redirect('/pages/donor.html?payment=failed&message=Payment failed');
                break;
            case 'PENDING':
                res.redirect('/pages/donor.html?payment=pending&message=Payment is being processed');
                break;
            default:
                res.redirect('/pages/donor.html?payment=error&message=Unknown payment status');
        }
        
    } catch (error) {
        console.error('Error fetching payment status:', error);
        res.redirect('/pages/donor.html?payment=error&message=Status check failed');
    }
};

// Verify payment (API endpoint)
const verifyPayment = async (req, res) => {
    try {
        const { orderId } = req.body;

        console.log(`✅ Verifying payment: order ${orderId}`);

        if (!orderId) {
            return res.status(400).json({ error: 'Order ID is required' });
        }

        // Fetch payment status
        const status = await fetchPaymentStatus(orderId);

        if (status === 'SUCCESS') {
            res.json({
                success: true,
                message: 'Payment verified successfully',
                status: status
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Payment verification failed',
                status: status
            });
        }
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ 
            error: 'Failed to verify payment',
            details: error.message 
        });
    }
};

// Handle Cashfree webhook
const handleCashfreeWebhook = async (req, res) => {
    try {
        const signature = req.headers['x-cf-signature'];
        const timestamp = req.headers['x-cf-timestamp'];
        const rawBody = req.body;

        console.log('📨 Cashfree webhook received');

        // For now, just acknowledge the webhook
        // You can add signature verification here if needed
        
        const webhookData = JSON.parse(rawBody.toString());
        console.log('Webhook data:', webhookData);

        if (webhookData.type === 'PAYMENT_SUCCESS_WEBHOOK') {
            const { order } = webhookData.data;
            if (order && order.order_id) {
                // Update payment status
                await fetchPaymentStatus(order.order_id);
            }
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Cashfree webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};

// Get user's donations
const getUserDonations = async (req, res) => {
    try {
        const donations = await Donation.findAll({
            where: { donorId: req.user.id },
            include: [
                { model: CharityProfile, as: 'charity', attributes: ['orgName', 'mission', 'category'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Format donations for frontend
        const formattedDonations = donations.map(donation => ({
            id: donation.id,
            amount: donation.amount,
            status: donation.status,
            message: donation.message,
            createdAt: donation.createdAt,
            charity: {
                id: donation.charity.id,
                name: donation.charity.orgName,
                mission: donation.charity.mission,
                category: donation.charity.category
            }
        }));

        res.json({
            success: true,
            donations: formattedDonations
        });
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
                status: 'completed'
            },
            include: [
                { model: User, as: 'user', attributes: ['name', 'email'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Format donations for frontend
        const formattedDonations = donations.map(donation => ({
            id: donation.id,
            amount: donation.amount,
            status: donation.status,
            message: donation.message,
            createdAt: donation.createdAt,
            donor: {
                name: donation.user.name,
                email: donation.user.email
            }
        }));

        res.json({
            success: true,
            donations: formattedDonations
        });
    } catch (error) {
        console.error('Get charity donations error:', error);
        res.status(500).json({ error: 'Failed to fetch donations' });
    }
};

// Get donation summary for user
const getDonationSummary = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get donation statistics
        const totalDonations = await Donation.count({
            where: { donorId: userId, status: 'completed' }
        });

        const totalAmount = await Donation.sum('amount', {
            where: { donorId: userId, status: 'completed' }
        }) || 0;

        // Get recent donations
        const recentDonations = await Donation.findAll({
            where: { donorId: userId, status: 'completed' },
            include: [
                { model: CharityProfile, as: 'charity', attributes: ['orgName', 'category'] }
            ],
            order: [['createdAt', 'DESC']],
            limit: 5
        });

        // Get donations by category
        const donationsByCategory = await Donation.findAll({
            where: { donorId: userId, status: 'completed' },
            include: [
                { model: CharityProfile, as: 'charity', attributes: ['category'] }
            ],
            attributes: ['amount'],
            raw: true
        });

        // Group by category
        const categoryStats = {};
        donationsByCategory.forEach(donation => {
            const category = donation['charity.category'] || 'other';
            if (!categoryStats[category]) {
                categoryStats[category] = { count: 0, amount: 0 };
            }
            categoryStats[category].count++;
            categoryStats[category].amount += parseFloat(donation.amount);
        });

        res.json({
            success: true,
            summary: {
                totalDonations,
                totalAmount: parseFloat(totalAmount).toFixed(2),
                recentDonations: recentDonations.map(d => ({
                    id: d.id,
                    amount: d.amount,
                    charity: d.charity.orgName,
                    category: d.charity.category,
                    createdAt: d.createdAt
                })),
                categoryStats
            }
        });
    } catch (error) {
        console.error('Get donation summary error:', error);
        res.status(500).json({ error: 'Failed to fetch donation summary' });
    }
};

module.exports = { 
    createPaymentOrder,
    getPaymentStatus,
    verifyPayment,
    handleCashfreeWebhook,
    getUserDonations, 
    getCharityDonations,
    getDonationSummary
};
