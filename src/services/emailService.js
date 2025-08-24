const sgMail = require('@sendgrid/mail');

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

class EmailService {
  constructor() {
    this.senderEmail = process.env.SENDER_EMAIL || 'noreply@charityplatform.com';
    this.isEnabled = !!process.env.SENDGRID_API_KEY;
  }

  // Send email helper
  async sendEmail(to, subject, html, text = null) {
    if (!this.isEnabled) {
      console.log(`📧 Email would be sent to ${to}: ${subject}`);
      console.log(`Content: ${text || html}`);
      return { success: true, message: 'Email logged (SendGrid not configured)' };
    }

    try {
      const msg = {
        to,
        from: this.senderEmail,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
      };

      await sgMail.send(msg);
      console.log(`✅ Email sent to ${to}: ${subject}`);
      return { success: true, message: 'Email sent successfully' };
    } catch (error) {
      console.error('SendGrid email error:', error);
      throw new Error('Failed to send email');
    }
  }

  // Welcome email for new users
  async sendWelcomeEmail(email, name, role) {
    const subject = 'Welcome to Charity Donation Platform!';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Welcome to Charity Donation Platform!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for joining our platform as a <strong>${role}</strong>.</p>
        
        ${role === 'charity' ? `
          <p>Your charity application is currently under review. You'll receive another email once it's approved by our admin team.</p>
        ` : role === 'user' ? `
          <p>You can now browse approved charities and make donations to support causes you care about.</p>
        ` : ''}
        
        <p>If you have any questions, feel free to contact our support team.</p>
        
        <p>Best regards,<br>
        The Charity Platform Team</p>
        
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  // Donation confirmation email
  async sendDonationConfirmation(email, donorName, charityName, amount, donationId) {
    const subject = `Donation Confirmation - $${amount} to ${charityName}`;
    const receiptUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/receipts/${donationId}`;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">Thank you for your donation! 💚</h2>
        <p>Hi ${donorName},</p>
        <p>Your donation has been successfully processed. Here are the details:</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #2c3e50;">Donation Details</h3>
          <p><strong>Amount:</strong> $${amount}</p>
          <p><strong>Charity:</strong> ${charityName}</p>
          <p><strong>Donation ID:</strong> ${donationId}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <p>
          <a href="${receiptUrl}" 
             style="background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
            Download Receipt
          </a>
        </p>
        
        <p>Your generosity makes a real difference. Thank you for supporting ${charityName}!</p>
        
        <p>Best regards,<br>
        The Charity Platform Team</p>
        
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  // Charity approval notification
  async sendCharityApprovalEmail(email, charityName, orgName) {
    const subject = 'Charity Application Approved! 🎉';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">Congratulations! Your charity has been approved! 🎉</h2>
        <p>Hi ${charityName},</p>
        <p>Great news! Your charity application for <strong>${orgName}</strong> has been approved by our admin team.</p>
        
        <div style="background: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #27ae60;">
          <h3 style="margin-top: 0; color: #155724;">What's Next?</h3>
          <ul style="color: #155724;">
            <li>Your charity is now visible to donors on our platform</li>
            <li>You can update your profile and add impact reports</li>
            <li>Donors can now make donations to your organization</li>
            <li>You'll receive notifications when donations are made</li>
          </ul>
        </div>
        
        <p>
          <a href="${process.env.BASE_URL || 'http://localhost:3000'}/pages/charity.html" 
             style="background: #27ae60; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
            Access Your Dashboard
          </a>
        </p>
        
        <p>Thank you for joining our platform. Together, we can make a positive impact!</p>
        
        <p>Best regards,<br>
        The Charity Platform Team</p>
        
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  // Charity rejection notification
  async sendCharityRejectionEmail(email, charityName, orgName) {
    const subject = 'Charity Application Update';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #e74c3c;">Charity Application Update</h2>
        <p>Hi ${charityName},</p>
        <p>Thank you for your interest in joining our Charity Donation Platform.</p>
        
        <p>After careful review, we're unable to approve the application for <strong>${orgName}</strong> at this time.</p>
        
        <div style="background: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e74c3c;">
          <p style="margin: 0; color: #721c24;">
            If you believe this is an error or would like to reapply with additional information, 
            please contact our support team.
          </p>
        </div>
        
        <p>We appreciate your commitment to making a positive impact.</p>
        
        <p>Best regards,<br>
        The Charity Platform Team</p>
        
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }
}

module.exports = new EmailService();
