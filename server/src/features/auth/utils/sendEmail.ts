import nodemailer from "nodemailer";
import { generateOTP } from "../utils/otp.util";

export const OTP_EXPIRY_MS = 60 * 1000;

type OtpEmailRecipient = {
  email: string;
  firstname: string;
  lastname: string;
};

type OtpEmailTemplate = {
  subject: string;
  heading: string;
  intro: string;
  body: string;
  closing: string;
};

const buildOtpEmailHtml = (recipient: OtpEmailRecipient, otp: string, template: OtpEmailTemplate) => {
  const fullName = `${recipient.firstname} ${recipient.lastname}`.trim();

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>${template.heading}, ${fullName}</h2>
      <p>${template.intro}</p>
      <p style="margin: 18px 0 8px;">${template.body}</p>
      <h1 style="color: #000000ff; font-size: 32px; letter-spacing: 4px; margin: 8px 0 16px;">${otp}</h1>
      <p>This code will expire in <b>60 seconds</b>. If you didn’t request this, please ignore this email.</p>
      <p>${template.closing}<br/>
      <b>The RideMotto Team 🏍️</b></p>
      <hr/>
      <p style="font-size: 12px; color: #777;">
        This is a computer-generated email. Please do not reply.
      </p>
    </div>
  `;
};

const sendOtpEmail = async ({
  email,
  firstname,
  lastname,
  template,
}: OtpEmailRecipient & { template: OtpEmailTemplate }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Email credentials are not set in environment variables");
      return;
    }

    const otp = generateOTP();
    console.log(`Generated OTP: ${otp}`);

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
    subject: template.subject,
    html: buildOtpEmailHtml({ email, firstname, lastname }, otp, template),
    };


    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${email}`);

  const otpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);
  console.log(`OTP expiry set to ${otpExpiry}`);

    return {otp, otpExpiry};
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email");
  }
};

export const sendPasswordResetOtpEmail = async (recipient: OtpEmailRecipient) => {
  return sendOtpEmail({
    ...recipient,
    template: {
      subject: "RideMotto - Password Reset OTP",
      heading: "Hi",
      intro: "We received a request to reset your password for your <b>RideMotto</b> account.",
      body: "Ang iyong One-Time Password (OTP) ay:",
      closing: "Thank you,",
    },
  });
};

export const sendAdminRegistrationOtpEmail = async (recipient: OtpEmailRecipient) => {
  return sendOtpEmail({
    ...recipient,
    template: {
      subject: "RideMotto - Admin Registration OTP",
      heading: "Hello",
      intro: "We received a request to create the first <b>RideMotto</b> admin account.",
      body: "Use the OTP below to confirm the admin registration:",
      closing: "Once verified, the admin account will be created securely.",
    },
  });
};

export const sendEmail = sendPasswordResetOtpEmail;
