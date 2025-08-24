const { User, CharityProfile, Donation } = require('../models');
const receiptService = require('../services/receiptService');

// Get receipt (HTML or PDF)
const getReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    const { format = 'html' } = req.query;

    console.log(`📄 Generating receipt for donation ${id}, format: ${format}`);

    // Find donation with related data
    const donation = await Donation.findOne({
      where: { id },
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: CharityProfile, as: 'charity', attributes: ['orgName', 'mission'] }
      ]
    });

    if (!donation) {
      console.log(`❌ Receipt not found for donation ${id}`);
      return res.status(404).json({ error: 'Receipt not found' });
    }

    console.log(`✅ Donation found: $${donation.amount} to ${donation.charity.orgName}`);

    // Check if user has access to this receipt
    const canAccess = req.user.role === 'admin' || 
                     req.user.id === donation.donorId ||  // Using correct column name
                     (req.user.role === 'charity' && donation.charity.userId === req.user.id);

    if (!canAccess) {
      console.log(`❌ Access denied for user ${req.user.id} to receipt ${id}`);
      return res.status(403).json({ error: 'Access denied' });
    }

    console.log(`✅ Access granted for receipt ${id}`);

    if (format === 'pdf') {
      // Generate PDF receipt
      const pdfBuffer = await receiptService.generatePDFReceipt(
        donation,
        donation.user,
        donation.charity
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="receipt-${donation.id}.pdf"`);
      res.send(pdfBuffer);
      console.log(`✅ PDF receipt generated for donation ${id}`);
    } else {
      // Generate HTML receipt
      const htmlReceipt = receiptService.generateHTMLReceipt(
        donation,
        donation.user,
        donation.charity
      );

      res.setHeader('Content-Type', 'text/html');
      res.send(htmlReceipt);
      console.log(`✅ HTML receipt generated for donation ${id}`);
    }
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({ error: 'Failed to generate receipt', details: error.message });
  }
};

module.exports = {
  getReceipt
};
