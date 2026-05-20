import { IRegisterRequest, IRegisterResponse } from "../auth.interface";
import { hashPassword } from "../utils/bcrypt.util";
import { validationRegisterInput } from "../utils/validation.util";
import { findUserByEmail, getUserCountByRole } from "../repository/user.repository";
import { sendAdminRegistrationOtpEmail } from "../utils/sendEmail";
import {
  consumePendingAdminSetup,
  getPendingAdminSetup,
  storePendingAdminSetup,
} from "../utils/adminSetupOtpStore";
import { setupFirstAdminAccount } from "./register.service";

type RequestFirstAdminOtpResponse = {
  message: string;
  expiresAt?: string;
  error?: string;
  errors?: Record<string, string>;
};

export const requestFirstAdminSetupOtp = async (
  userData: IRegisterRequest
): Promise<RequestFirstAdminOtpResponse> => {
  const existingAdminCount = await getUserCountByRole("admin");

  if (existingAdminCount > 0) {
    return {
      message: "Admin account already exists",
      error: "Admin account already exists",
    };
  }

  const { email, firstname, lastname, password, confirmPassword } = userData;

  const validation = validationRegisterInput({ email, firstname, lastname, password, confirmPassword });
  if (!validation.valid) {
    return {
      message: validation.message,
      error: validation.message,
      errors: (validation as any).errors || undefined,
    };
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return {
      message: "User already exists",
      error: "User already exists",
      errors: { email: "User with this email already exists." },
    };
  }

  const otpResult = await sendAdminRegistrationOtpEmail({ email, firstname, lastname });

  if (!otpResult) {
    return {
      message: "Failed to send admin registration OTP",
      error: "Failed to send admin registration OTP",
    };
  }

  const hashedPassword = await hashPassword(password);

  storePendingAdminSetup(email, {
    userData: {
      ...userData,
      email: email.trim(),
      password: hashedPassword,
      role: "admin",
      passwordAlreadyHashed: true,
    },
    otp: otpResult.otp,
    otpExpiry: otpResult.otpExpiry,
  });

  return {
    message: "OTP sent to your email. Enter it within 60 seconds to create the admin account.",
    expiresAt: otpResult.otpExpiry.toISOString(),
  };
};

export const verifyFirstAdminSetupOtp = async (email: string, otp: string): Promise<IRegisterResponse> => {
  const pendingSetup = getPendingAdminSetup(email);

  if (!pendingSetup) {
    return {
      message: "OTP has expired. Please request a new admin registration code.",
      error: "OTP has expired",
    };
  }

  if (pendingSetup.otp !== otp) {
    return {
      message: "Invalid OTP provided",
      error: "Invalid OTP provided",
    };
  }

  if (pendingSetup.otpExpiry && new Date() > pendingSetup.otpExpiry) {
    consumePendingAdminSetup(email);
    return {
      message: "OTP has expired. Please request a new admin registration code.",
      error: "OTP has expired",
    };
  }

  consumePendingAdminSetup(email);

  const result = await setupFirstAdminAccount(pendingSetup.userData);

  return result;
};