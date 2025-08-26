const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || 'your-email@gmail.com',
      pass: process.env.SMTP_PASS || 'your-app-password'
    }
  });
};

// Send welcome email
const sendWelcomeEmail = async (email, firstName, username) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Indian Navy Training Platform" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Welcome to Indian Navy Training Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">⚓ Indian Navy Training Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Welcome aboard!</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #1e3c72; margin-bottom: 20px;">Welcome, ${firstName}!</h2>
            
            <p style="color: #333; line-height: 1.6; margin-bottom: 20px;">
              Thank you for joining the Indian Navy Training Platform. Your account has been successfully created with the username: <strong>${username}</strong>
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #1e3c72; margin: 20px 0;">
              <h3 style="color: #1e3c72; margin-top: 0;">What's Next?</h3>
              <ul style="color: #333; line-height: 1.6;">
                <li>Complete your profile information</li>
                <li>Browse available training courses</li>
                <li>Start your learning journey</li>
                <li>Track your progress and achievements</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" 
                 style="background: #1e3c72; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Access Your Account
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              If you have any questions or need assistance, please contact your training administrator.
            </p>
          </div>
          
          <div style="background: #1e3c72; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 Indian Navy Training Platform. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; opacity: 0.8;">Secure access for authorized personnel only.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${email}`);
    
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, firstName, resetToken) => {
  try {
    const transporter = createTransporter();
    
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"Indian Navy Training Platform" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Password Reset Request - Indian Navy Training Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">⚓ Indian Navy Training Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Password Reset Request</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #1e3c72; margin-bottom: 20px;">Hello, ${firstName}</h2>
            
            <p style="color: #333; line-height: 1.6; margin-bottom: 20px;">
              We received a request to reset your password for your Indian Navy Training Platform account.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #dc3545; margin: 20px 0;">
              <h3 style="color: #dc3545; margin-top: 0;">⚠️ Important Security Notice</h3>
              <p style="color: #333; line-height: 1.6; margin-bottom: 0;">
                This link will expire in 1 hour for security reasons. If you didn't request this password reset, please ignore this email.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Reset Your Password
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${resetUrl}" style="color: #1e3c72; word-break: break-all;">${resetUrl}</a>
            </p>
          </div>
          
          <div style="background: #1e3c72; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 Indian Navy Training Platform. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; opacity: 0.8;">Secure access for authorized personnel only.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${email}`);
    
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

// Send course enrollment notification
const sendCourseEnrollmentEmail = async (email, firstName, courseTitle) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Indian Navy Training Platform" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Course Enrollment - ${courseTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">⚓ Indian Navy Training Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Course Enrollment Confirmation</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #1e3c72; margin-bottom: 20px;">Hello, ${firstName}</h2>
            
            <p style="color: #333; line-height: 1.6; margin-bottom: 20px;">
              You have been successfully enrolled in the course: <strong>${courseTitle}</strong>
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745; margin: 20px 0;">
              <h3 style="color: #28a745; margin-top: 0;">📚 Course Details</h3>
              <p style="color: #333; line-height: 1.6; margin-bottom: 0;">
                You can now access this course from your dashboard. Make sure to complete all required modules and assessments.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" 
                 style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Go to Dashboard
              </a>
            </div>
          </div>
          
          <div style="background: #1e3c72; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 Indian Navy Training Platform. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; opacity: 0.8;">Secure access for authorized personnel only.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Course enrollment email sent to ${email}`);
    
  } catch (error) {
    console.error('Error sending course enrollment email:', error);
    throw error;
  }
};

// Send course completion notification
const sendCourseCompletionEmail = async (email, firstName, courseTitle, score) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Indian Navy Training Platform" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Course Completed - ${courseTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">⚓ Indian Navy Training Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Course Completion Certificate</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #1e3c72; margin-bottom: 20px;">Congratulations, ${firstName}!</h2>
            
            <p style="color: #333; line-height: 1.6; margin-bottom: 20px;">
              You have successfully completed the course: <strong>${courseTitle}</strong>
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #ffd700; margin: 20px 0;">
              <h3 style="color: #1e3c72; margin-top: 0;">🏆 Achievement Unlocked</h3>
              <p style="color: #333; line-height: 1.6; margin-bottom: 10px;">
                <strong>Course:</strong> ${courseTitle}<br>
                <strong>Score:</strong> ${score}%<br>
                <strong>Status:</strong> ${score >= 70 ? 'Passed' : 'Completed'}
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" 
                 style="background: #1e3c72; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                View Certificate
              </a>
            </div>
          </div>
          
          <div style="background: #1e3c72; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 Indian Navy Training Platform. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; opacity: 0.8;">Secure access for authorized personnel only.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Course completion email sent to ${email}`);
    
  } catch (error) {
    console.error('Error sending course completion email:', error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendCourseEnrollmentEmail,
  sendCourseCompletionEmail
}; 