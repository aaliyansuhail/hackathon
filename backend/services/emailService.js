const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Create a test transporter for development
// In production, replace with your actual email service credentials
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || 'your_email@gmail.com',
      pass: process.env.SMTP_PASS || 'your_app_password'
    }
  });
};

// Generate a random verification token
const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Send verification email
const sendVerificationEmail = async (email, fullName, verificationToken) => {
  try {
    const transporter = createTransporter();
    
    // Verification URL - adjust the frontend URL as needed
    const verificationUrl = `http://localhost:5000/api/auth/verify-email?token=${verificationToken}&email=${email}`;
    
    const mailOptions = {
      from: `"Your App" <${process.env.SMTP_USER || 'noreply@yourapp.com'}>`,
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Email Verification Required</h2>
          <p>Hello ${fullName},</p>
          <p>Thank you for signing up! Please verify your email address to complete your registration.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Verify Email
            </a>
          </div>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p style="color: #999; font-size: 12px; margin-top: 20px;">
            This verification link will expire in 24 hours. If you didn't sign up for this account, you can safely ignore this email.
          </p>
        </div>
      `
    };
    
    // For development, you might want to use Ethereal Email for testing
    if (process.env.NODE_ENV !== 'production' && !process.env.SMTP_USER) {
      // Create a test account if not in production
      const testAccount = await nodemailer.createTestAccount();
      const testTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      
      const info = await testTransporter.sendMail(mailOptions);
      console.log('Test email sent. Preview URL:', nodemailer.getTestMessageUrl(info));
      return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
    }
    
    // Send actual email
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  generateVerificationToken,
  sendVerificationEmail
};
