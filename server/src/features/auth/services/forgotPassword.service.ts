import { findUserByEmail } from "../repository/user.repository";
import { sendPasswordResetOtpEmail } from "../utils/sendEmail";
import { updateUserOTP, updateUserPassword } from "../repository/user.repository";
import { isStrongPassword } from "../utils/validation.util";
import { hashPassword } from "../utils/bcrypt.util";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";

export const forgotPasswordService = async (email: string) => {
    const user = await findUserByEmail(email); 
    if (!user) {
        console.log("Forgot Password: Email not found in database");
        return null;
    }

    const sendOtp = await sendPasswordResetOtpEmail({ email, firstname: user.firstname, lastname: user.lastname });

    if (!sendOtp) {
        console.log("Forgot Password: Failed to send OTP email");
        throw new Error("Failed to send OTP email");
    }
    console.log(`Forgot Password: OTP sent to ${email} ${sendOtp.otp} expiring at ${sendOtp.otpExpiry}`);


    const updateUserOtp = await updateUserOTP(email, sendOtp.otp, sendOtp.otpExpiry);

    if (!updateUserOtp) {
        console.log("Forgot Password: Failed to update OTP in database");
        throw new Error("Failed to update OTP in database");
    }
    return sendOtp.otp;


};

export const verifyOTPService = async (email: string, otp: string) => {
  const user = await findUserByEmail(email);

  if(otp.length != 4){
    console.log("Verify OTP: OTP must be 4 digits");
    return { success: false, message: "OTP must be 4 digits" };
  }
  
  if(otp.match(/\D/)){
    console.log("Verify OTP: OTP must contain only digits");
    return { success: false, message: "OTP must contain only digits" };
  }

  if (!user) {
    console.log("Verify OTP: Email not found in database");
    return { success: false, message: "Email not found in database" };
  }

  if (user.otp !== otp) {
    console.log("Verify OTP: Invalid OTP provided");
    return { success: false, message: "Invalid OTP provided" };
  }

  if (user.otp_expiry && new Date() > user.otp_expiry) {
    console.log("Verify OTP: OTP has expired");
    return { success: false, message: "OTP has expired" };
  }

  if (user.otp === otp) {
    const clearOtp = await updateUserOTP(email, "", new Date(0));
    if (!clearOtp) {
      console.log("Verify OTP: Failed to clear OTP in database");
      return { success: false, message: "Failed to clear OTP in database" };
    }
  }

  console.log("Verify OTP: OTP verified successfully");
  return { success: true, message: "OTP verified successfully" };
};

export const resetPasswordService = async (email: string, newPassword: string) => {
  const user = await findUserByEmail(email);

  if (!user) {
    console.log("Reset Password: Email not found in database");
    return { success: false, message: "Email not found in database" };
  }

  if (!isStrongPassword(newPassword)) {
    console.log("Reset Password: Weak password provided");
    return {
      success: false,
      message: "Password too weak. Minimum 8 characters and 2 numbers required.",
    };
  }

  const hashedPassword = await hashPassword(newPassword);
  const updatedUser = await updateUserPassword(email, hashedPassword);

  const token = generateToken({ email: user.email, user_id: user.user_id });
  const refreshToken = generateRefreshToken({ email: user.email, user_id: user.user_id });

  if (!updatedUser) {
    return { success: false, message: "Failed to update password in database" };
  }

  return { 
    success: true, 
    message: "Password reset successfully", 
    token,
    refreshToken,
    user: {
      user_id: user.user_id,
      firstname: user.firstname,
      lastname: user.lastname,
      userName: `${user.firstname} ${user.lastname}`,
      email: user.email,
      role: user.role,
      image_url: user.image_url,
      phone: user.phone,
      address: user.address,
      token,
      refreshToken,
    },
  };
};
