import nodemailer from "nodemailer";
import { generateOTP } from "../utils/otp.util";

export const sendEmail = async ({ email, firstname, lastname }: { email: string, firstname: string, lastname: string }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Email credentials are not set in environment variables");
      return;
    }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
  console.log(`Generated OTP: ${otp}, Expiry: ${otpExpiry}`);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
    from: `"RideMotto Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "RideMotto - Password Reset OTP",
    html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>Hi, ${firstname} ${lastname}</h2>
        <p>We received a request to reset your password for your <b>RideMotto</b> account.</p>

        <p>Ang iyong One-Time Password (OTP) ay:</p>
        <h1 style="color: #000000ff; font-size: 32px; letter-spacing: 4px;">${otp}</h1>

        <p>This code will expire in <b>5 minutes</b>. If you didn’t request a password reset, please ignore this email.</p>

        <p>Thank you,<br/>
        <b>The RideMotto Team 🏍️</b></p>

        <hr/>
        <p style="font-size: 12px; color: #777;">
            This is a computer-generated email. Please do not reply.
        </p>
        </div>
    `,
    };


    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${email}`);

    return {otp, otpExpiry};
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email");
  }
};
