const axios = require('axios');
const { appId, secretKey, baseUrl } = require('../config/cashfree-config.js');
const db = require('../models/index.js');
const Payment = db.Payment;
const User = db.User;
const Donation = db.Donation;
const { sequelize } = db; // Import sequelize instance for transactions

const createOrder = async (
    order_amount,
    order_currency = 'INR',
    order_id,
    customer_id,
    customer_phone,
    userId,
    charityId,
    donationId
) => {
    // Start a database transaction
    const transaction = await sequelize.transaction();
    
    try {
        console.log('Creating Cashfree order with:', {
            order_amount,
            order_id,
            customer_id,
            appId,
            baseUrl
        });

        const expiryDate = new Date(Date.now() + 60 * 60 * 1000);
        const formattedExpiryDate = expiryDate.toISOString();
        
        const orderRequest = {
            order_amount: order_amount,
            order_currency: order_currency,
            order_id: order_id,
            customer_details: {
                customer_id: customer_id,
                customer_phone: customer_phone
            },
            order_meta: {
                return_url: `${process.env.BASE_URL || 'http://localhost:3000'}/api/donations/status/${order_id}`,
                payment_methods: "cc,dc,upi"
            },
            order_expiry_time: formattedExpiryDate
        };

        console.log('Cashfree order request:', orderRequest);

        // Call Cashfree API
        const response = await axios.post(`${baseUrl}/orders`, orderRequest, {
            headers: {
                'Content-Type': 'application/json',
                'x-api-version': '2023-08-01',
                'x-client-id': appId,
                'x-client-secret': secretKey
            }
        });

        console.log('Cashfree API response:', response.data);

        // Save payment record in database within transaction
        await Payment.create({
            orderId: order_id,
            donationId: donationId,
            userId: userId,
            charityId: charityId,
            amount: order_amount,
            status: 'PENDING',
            paymentSessionId: response.data.payment_session_id,
            cashfreeOrderId: response.data.cf_order_id
        }, { transaction });

        // Commit the transaction
        await transaction.commit();
        
        console.log(`Payment order created successfully: ${order_id}`);
        return response.data.payment_session_id;
        
    } catch (error) {
        // Rollback the transaction on error
        await transaction.rollback();
        console.log('Error creating order:', error.response?.data || error.message);
        console.log('Full error:', error);
        throw error;
    }
};

const fetchPaymentStatus = async (orderId) => {
    // Start a database transaction
    const transaction = await sequelize.transaction();
    
    try {
        console.log(`Fetching payment status for order: ${orderId}`);
        
        // Get payment record first
        const payment = await Payment.findOne({ 
            where: { orderId: orderId },
            include: [
                { model: Donation, as: 'donation' },
                { model: User, as: 'user' }
            ],
            transaction 
        });
        
        if (!payment) {
            await transaction.rollback();
            throw new Error('Payment record not found');
        }

        // If payment is already successful, don't check again
        if (payment.status === 'SUCCESS') {
            await transaction.commit();
            return 'SUCCESS';
        }

        // Call Cashfree API to get payment status
        const response = await axios.get(`${baseUrl}/orders/${orderId}/payments`, {
            headers: {
                'Content-Type': 'application/json',
                'x-api-version': '2023-08-01',
                'x-client-id': appId,
                'x-client-secret': secretKey
            }
        });

        let orderStatus;
        const payments = response.data;

        if (payments && payments.length > 0) {
            const successfulPayments = payments.filter(transaction => transaction.payment_status === "SUCCESS");
            const pendingPayments = payments.filter(transaction => transaction.payment_status === "PENDING");
            
            if (successfulPayments.length > 0) {
                orderStatus = "SUCCESS"
            } else if (pendingPayments.length > 0) {
                orderStatus = "PENDING"
            } else {
                orderStatus = "FAILED"
            }
        } else {
            orderStatus = "FAILED";
        }

        console.log(`Payment status for ${orderId}: ${orderStatus}`);

        // Update payment status within transaction
        await payment.update({ status: orderStatus }, { transaction });
        
        // If payment successful, update donation status
        if (orderStatus === "SUCCESS" && payment.donation) {
            await payment.donation.update({ status: 'completed' }, { transaction });
            console.log(`Donation ${payment.donation.id} marked as completed`);
            
            // Send confirmation email (don't await to avoid blocking)
            sendConfirmationEmail(payment).catch(err => 
                console.error('Email sending failed:', err)
            );
        } else if (orderStatus === "FAILED" && payment.donation) {
            await payment.donation.update({ status: 'failed' }, { transaction });
            console.log(`Donation ${payment.donation.id} marked as failed`);
        }

        // Commit all changes
        await transaction.commit();
        return orderStatus;
        
    } catch (error) {
        // Rollback the transaction on error
        await transaction.rollback();
        console.log('Error fetching payment status:', error.response?.data || error.message);
        throw error;
    }
}

// Send confirmation email
const sendConfirmationEmail = async (payment) => {
    try {
        const emailService = require('./emailService');
        if (payment.user && payment.donation) {
            await emailService.sendDonationConfirmation(
                payment.user.email,
                payment.user.name,
                'Charity', // You can get charity name from payment.charity if needed
                payment.amount,
                payment.donation.id
            );
            console.log('✅ Confirmation email sent');
        }
    } catch (error) {
        console.error('Email sending failed:', error);
    }
};

module.exports = {
    createOrder,
    fetchPaymentStatus
};
