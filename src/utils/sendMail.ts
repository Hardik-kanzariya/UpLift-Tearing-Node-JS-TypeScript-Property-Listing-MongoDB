import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
    service: "gmail",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER || 'hardikkanzariya620@gmail.com',
        pass: process.env.EMAIL_PASS || 'hjaiovhlogkvqjjq',
    },
    tls: {
        rejectUnauthorized: false,
    }
})

/**
 * Send an email
 * @param receiverEmail Recipient email address
 * @param message Body of the email
 * @param subject Subject of the email
 * @returns Promise<boolean> indicating success or failure
 */

export const sendMail = async (
    receiverEmail: string,
    message: string,
    subject: string
): Promise<Boolean> => {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER || 'hardikkanzariya620@gmail.com',
            to: receiverEmail,
            subject,
            text: message,
            html: `<h3> Hello,</h3><p>${message}</p><p>This OTP is valid for 5 minutes.</p>`,
        });

        console.log("Password email sent successfully to:", receiverEmail);
        return true;

    } catch (error) {
        console.error("Error sending Password email:", error);
        return false;
    }
}