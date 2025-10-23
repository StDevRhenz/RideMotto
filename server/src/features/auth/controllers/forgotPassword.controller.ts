import { Request, Response } from "express";
import { forgotPasswordService, verifyOTPService, resetPasswordService } from "../services/forgotPassword.service";

export const forgotPassword = async (req: Request, res: Response) => {
    try{
        const {email} = req.body;

        if (!email) {
            console.log("No email provided for password reset");
            return res.status(400).json({ message: "Email is required" });
        }

        const result = await forgotPasswordService(email);

        if (!result) {
            return res.status(404).json({ message: "Email not found" });
        }

        return res.status(200).json({ 
            message: "OTP sent to email",
            // otp: result
        });

    }catch(error: any){
        return res.status(500).json({ message: "Something went wrong", error: error.message });
    }

};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const result = await verifyOTPService(email, otp);

    if (!result.success) {
      return res.status(400).json({ message: result.message });
    }

    return res.status(200).json({ message: result.message });

  } catch (error: any) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: "Email and new password are required" });
    }

    const result = await resetPasswordService(email, newPassword);

    if (!result.success) {
      return res.status(400).json({ message: result.message });
    }

    return res.status(200).json({ 
      message: result.message,
      token: result.token,
      refreshToken: result.refreshToken 
    });
  } catch (error: any) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};
