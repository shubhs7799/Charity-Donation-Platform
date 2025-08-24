const PDFDocument = require('pdfkit');

class ReceiptService {
  // Generate receipt number in format DON-YYYYMM-ID
  generateReceiptNumber(donation) {
    const date = new Date(donation.createdAt);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const shortId = donation.id.split('-')[0].toUpperCase();
    return `DON-${year}${month}-${shortId}`;
  }

  // Generate PDF receipt
  generatePDFReceipt(donation, donor, charity) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const chunks = [];

        // Collect PDF data
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(chunks);
          resolve(pdfBuffer);
        });

        const receiptNumber = this.generateReceiptNumber(donation);
        const paymentStatus = donation.status || 'completed';  // Use status field

        // Header with logo area
        doc.fontSize(24)
           .fillColor('#2c3e50')
           .text('DONATION RECEIPT', 50, 50, { align: 'center' });

        doc.fontSize(12)
           .fillColor('#666')
           .text('Charity Donation Platform', 50, 80, { align: 'center' })
           .text('Making a difference together', 50, 95, { align: 'center' });

        // Receipt number (top right)
        doc.fontSize(10)
           .fillColor('#333')
           .text(`Receipt #: ${receiptNumber}`, 400, 50, { align: 'right' })
           .text(`Date: ${new Date(donation.createdAt).toLocaleDateString()}`, 400, 65, { align: 'right' });

        // Main receipt box
        const boxY = 130;
        doc.rect(50, boxY, 500, 280)
           .stroke('#ddd');

        // Receipt title
        doc.fontSize(16)
           .fillColor('#2c3e50')
           .text('DONATION DETAILS', 70, boxY + 20);

        // Donation info section
        const detailsY = boxY + 60;
        const lineHeight = 20;

        doc.fontSize(12)
           .fillColor('#333');

        // Left column - Donor info
        doc.text('DONOR INFORMATION', 70, detailsY, { underline: true })
           .text(`Name: ${donor.name}`, 70, detailsY + 25)
           .text(`Email: ${donor.email}`, 70, detailsY + 45)
           .text(`Donation ID: ${donation.id}`, 70, detailsY + 65);

        // Right column - Charity info
        doc.text('CHARITY INFORMATION', 320, detailsY, { underline: true })
           .text(`Organization: ${charity.orgName}`, 320, detailsY + 25)
           .text(`Mission: ${(charity.mission || 'Not provided').substring(0, 40)}...`, 320, detailsY + 45)
           .text(`Location: ${charity.location || 'Not specified'}`, 320, detailsY + 65);

        // Amount section (highlighted)
        const amountY = detailsY + 110;
        doc.rect(70, amountY, 460, 50)
           .fillAndStroke('#f8f9fa', '#ddd');

        doc.fontSize(14)
           .fillColor('#27ae60')
           .text('DONATION AMOUNT', 90, amountY + 10)
           .fontSize(20)
           .text(`$${parseFloat(donation.amount).toFixed(2)}`, 90, amountY + 25);

        doc.fontSize(12)
           .fillColor('#333')
           .text(`Payment Status: ${paymentStatus.toUpperCase()}`, 320, amountY + 15)
           .text(`Payment Date: ${new Date(donation.createdAt).toLocaleDateString()}`, 320, amountY + 35);

        // Tax deduction notice
        doc.fontSize(10)
           .fillColor('#666')
           .text('This receipt may be used for tax deduction purposes. Please consult your tax advisor.', 70, boxY + 240, { align: 'center', width: 460 });

        // Thank you section
        doc.fontSize(16)
           .fillColor('#27ae60')
           .text('Thank you for your generous donation!', 50, 450, { align: 'center' });

        doc.fontSize(12)
           .fillColor('#666')
           .text(`Your contribution to ${charity.orgName} makes a real difference in the community.`, 50, 475, { align: 'center', width: 500 });

        // Footer
        doc.fontSize(8)
           .fillColor('#999')
           .text(`Generated on ${new Date().toLocaleString()}`, 50, 720, { align: 'center' })
           .text('Charity Donation Platform - Secure • Transparent • Impactful', 50, 735, { align: 'center' })
           .text(`Receipt Number: ${receiptNumber}`, 50, 750, { align: 'center' });

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  // Generate HTML receipt
  generateHTMLReceipt(donation, donor, charity) {
    const receiptNumber = this.generateReceiptNumber(donation);
    const paymentStatus = donation.status || 'completed';  // Use status field
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Donation Receipt - ${receiptNumber}</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 20px; 
            line-height: 1.6;
            color: #333;
          }
          .header { 
            text-align: center; 
            border-bottom: 3px solid #2c3e50; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
          }
          .header h1 { 
            color: #2c3e50; 
            margin: 0; 
            font-size: 2.5em;
            font-weight: 300;
          }
          .header p { 
            color: #666; 
            margin: 5px 0; 
            font-size: 1.1em;
          }
          .receipt-number {
            position: absolute;
            top: 20px;
            right: 20px;
            background: #f8f9fa;
            padding: 10px;
            border-radius: 4px;
            font-size: 0.9em;
            color: #666;
          }
          .receipt-box { 
            border: 2px solid #ddd; 
            padding: 30px; 
            border-radius: 8px; 
            background: #fdfdfd;
            margin: 20px 0;
          }
          .receipt-title {
            font-size: 1.5em;
            color: #2c3e50;
            margin-bottom: 20px;
            text-align: center;
            font-weight: 500;
          }
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin: 20px 0;
          }
          .info-section h3 {
            color: #2c3e50;
            border-bottom: 2px solid #3498db;
            padding-bottom: 5px;
            margin-bottom: 15px;
            font-size: 1.1em;
          }
          .detail-row { 
            margin: 10px 0; 
            padding: 8px 0; 
          }
          .detail-label { 
            font-weight: 600; 
            color: #555; 
            display: inline-block;
            width: 100px;
          }
          .detail-value { 
            color: #333; 
          }
          .amount-section {
            background: linear-gradient(135deg, #27ae60, #2ecc71);
            color: white;
            padding: 25px;
            border-radius: 8px;
            text-align: center;
            margin: 25px 0;
          }
          .amount-section h3 {
            margin: 0 0 10px 0;
            font-size: 1.2em;
            font-weight: 300;
          }
          .amount {
            font-size: 2.5em;
            font-weight: bold;
            margin: 10px 0;
          }
          .payment-status {
            background: rgba(255,255,255,0.2);
            padding: 5px 15px;
            border-radius: 20px;
            display: inline-block;
            margin-top: 10px;
            font-size: 0.9em;
          }
          .thank-you { 
            text-align: center; 
            margin: 40px 0; 
            padding: 30px; 
            background: linear-gradient(135deg, #d4edda, #c3e6cb);
            border-radius: 8px; 
            color: #155724; 
          }
          .thank-you h3 {
            color: #155724;
            margin-top: 0;
            font-size: 1.5em;
          }
          .tax-notice {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
            font-size: 0.9em;
            color: #856404;
            text-align: center;
          }
          .footer { 
            text-align: center; 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 2px solid #eee; 
            color: #666; 
            font-size: 0.9em; 
          }
          .actions {
            text-align: center;
            margin: 30px 0;
          }
          .btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 4px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            margin: 0 10px;
            font-size: 1em;
          }
          .btn:hover {
            background: #2980b9;
          }
          @media print { 
            body { margin: 0; } 
            .actions { display: none; }
            .receipt-number { position: static; float: right; }
          }
          @media (max-width: 600px) {
            .info-grid { grid-template-columns: 1fr; gap: 20px; }
            .receipt-number { position: static; text-align: center; margin-bottom: 20px; }
          }
        </style>
      </head>
      <body>
        <div class="receipt-number">
          <strong>Receipt #:</strong> ${receiptNumber}<br>
          <strong>Date:</strong> ${new Date(donation.createdAt).toLocaleDateString()}
        </div>

        <div class="header">
          <h1>DONATION RECEIPT</h1>
          <p>Charity Donation Platform</p>
          <p>Making a difference together</p>
        </div>

        <div class="receipt-box">
          <div class="receipt-title">DONATION DETAILS</div>
          
          <div class="info-grid">
            <div class="info-section">
              <h3>Donor Information</h3>
              <div class="detail-row">
                <span class="detail-label">Name:</span>
                <span class="detail-value">${donor.name}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email:</span>
                <span class="detail-value">${donor.email}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Donation ID:</span>
                <span class="detail-value">${donation.id}</span>
              </div>
            </div>
            
            <div class="info-section">
              <h3>Charity Information</h3>
              <div class="detail-row">
                <span class="detail-label">Organization:</span>
                <span class="detail-value">${charity.orgName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Mission:</span>
                <span class="detail-value">${charity.mission || 'Not provided'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Location:</span>
                <span class="detail-value">${charity.location || 'Not specified'}</span>
              </div>
            </div>
          </div>

          <div class="amount-section">
            <h3>DONATION AMOUNT</h3>
            <div class="amount">$${parseFloat(donation.amount).toFixed(2)}</div>
            <div class="payment-status">Status: ${paymentStatus.toUpperCase()}</div>
          </div>

          <div class="tax-notice">
            <strong>Tax Deduction Notice:</strong> This receipt may be used for tax deduction purposes. 
            Please consult your tax advisor for specific guidance.
          </div>
        </div>

        <div class="thank-you">
          <h3>Thank you for your generous donation! 💚</h3>
          <p>Your contribution to <strong>${charity.orgName}</strong> makes a real difference in the community.</p>
          <p>Together, we're creating positive change and supporting important causes.</p>
        </div>

        <div class="actions">
          <button onclick="window.print()" class="btn">🖨️ Print Receipt</button>
          <a href="/receipts/${donation.id}?format=pdf" class="btn">📥 Download PDF</a>
        </div>

        <div class="footer">
          <p><strong>Receipt Number:</strong> ${receiptNumber}</p>
          <p>Generated on ${new Date().toLocaleString()}</p>
          <p>Charity Donation Platform - Secure • Transparent • Impactful</p>
          <p>For questions about this donation, please contact our support team.</p>
        </div>
      </body>
      </html>
    `;
  }
}

module.exports = new ReceiptService();
