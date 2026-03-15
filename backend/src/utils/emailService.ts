
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER || 'ethereal_user',
        pass: process.env.SMTP_PASS || 'ethereal_pass',
    },
});

export const sendVerificationEmail = async (to: string, name: string, isApproved: boolean = true) => {
    try {
        const subject = isApproved ? 'Account Verified - Medify' : 'Registration Rejected - Medify';
        const html = isApproved ? `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Welcome to Medify!</h2>
                <p>Dear ${name},</p>
                <p>Your account has been verified by your counselor. You can now log in to the portal.</p>
                <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Login Now</a></p>
                <p>Best regards,<br>Medify Team</p>
            </div>
        ` : `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Registration Update</h2>
                <p>Dear ${name},</p>
                <p>Your registration request for Medify has been rejected by the counselor.</p>
                <p>Please contact your department counselor for more details.</p>
                <p>Best regards,<br>Medify Team</p>
            </div>
        `;

        const info = await transporter.sendMail({
            from: `"Medify" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html,
        });

        console.log('Message sent: %s', info.messageId);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

export const sendCredentialsEmail = async (to: string, name: string, studentId: string, tempPass: string) => {
    try {
        const info = await transporter.sendMail({
            from: `"Medify" <${process.env.SMTP_USER}>`,
            to,
            subject: 'New Account & Login Credentials - Medify',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Welcome to Medify!</h2>
                    <p>Dear ${name},</p>
                    <p>Your student account has been created by your counselor.</p>
                    <p><strong>Your Temporary Credentials:</strong></p>
                    <ul>
                        <li><strong>Login ID (Email):</strong> ${to}</li>
                        <li><strong>Student ID:</strong> ${studentId}</li>
                        <li><strong>Temporary Password:</strong> ${tempPass}</li>
                    </ul>
                    <p>Please login and change your password immediately.</p>
                    <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Login Now</a></p>
                    <p>Best regards,<br>Medify Team</p>
                </div>
            `,
        });

        console.log('Credentials Message sent: %s', info.messageId);
        return true;
    } catch (error) {
        console.error('Error sending credentials email:', error);
        return false;
    }
};
