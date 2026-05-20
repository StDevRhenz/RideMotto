import { Request, Response } from "express";
import { IRegisterRequest, IRegisterResponse, IverifyOTPResponse } from "../auth.interface";
import { requestFirstAdminSetupOtp, verifyFirstAdminSetupOtp } from "../services/adminSetupOtp.service";

export const setupFirstAdmin = async (
  req: Request<{}, {}, IRegisterRequest>,
  res: Response<{ message: string; expiresAt?: string; error?: string; errors?: Record<string, string> }>
) => {
  try {
    const { firstname, lastname, email, password, confirmPassword, phone, address } = req.body;

    const result = await requestFirstAdminSetupOtp({
      firstname,
      lastname,
      email,
      password,
      confirmPassword,
      role: "admin",
      phone,
      address,
    });

    if (result.errors) {
      return res.status(400).json({ message: result.message, errors: result.errors });
    }

    if (result.error) {
      return res.status(409).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const verifyFirstAdminSetup = async (
  req: Request<{}, {}, { email: string; otp: string }>,
  res: Response<IRegisterResponse | IverifyOTPResponse>
) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const result = await verifyFirstAdminSetupOtp(email, otp);

    if (result.errors) {
      return res.status(400).json({ message: result.message, errors: result.errors });
    }

    if (result.error) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};