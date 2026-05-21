import { Router } from "express";

import { getUserInformation, loginUser} from "./../controllers/login.controller";
import { registerUser } from "../controllers/register.controller";
import { history } from "../controllers/history.controller";
import { adminUpdateUserController, updateUser } from "../controllers/update.controller";
import { loginRateLimiter } from "../middleware/rateLimiter";
import { verifyJWT } from "../middleware/auth.middleware";
import { refreshTokenController } from "../controllers/refreshToken.controller";
import { forgotPassword, verifyOTP, resetPassword } from "../controllers/forgotPassword.controller";
import { upload } from "../utils/fileUpload";
import { loginAdmin } from "../controllers/admin.controller";
import { setupFirstAdmin, verifyFirstAdminSetup } from "../controllers/setupAdmin.controller";
import { getAdminSetupStatus } from "../controllers/adminSetup.controller";
// admin
import { getAllUsersAccount } from "../controllers/getAllUserAccounts.controller";

const router = Router();
// Public routes

//login ✔
router.post("/login", loginRateLimiter, loginUser);

router.post("/admin/login", loginRateLimiter, loginAdmin);

router.post("/history", loginRateLimiter, history);

// Register ✔
router.post("/register", loginRateLimiter, registerUser);

// First admin setup ✔
router.post("/setup-first-admin", setupFirstAdmin);

router.post("/setup-first-admin/verify-otp", verifyFirstAdminSetup);

// Check if first admin is still needed ✔
router.get("/admin-setup-status", getAdminSetupStatus);

// Forgot password ✔
router.post("/forgot-password", loginRateLimiter, forgotPassword);

// Verify OTP ✔
router.post("/verify-otp", loginRateLimiter, verifyOTP);

// Reset Password ✔
router.post("/reset-password", loginRateLimiter, resetPassword);

// verify JWT ✔
router.post("/verify-token", loginRateLimiter, verifyJWT);

// Refresh token ✔
router.post("/refresh-token", loginRateLimiter, refreshTokenController);

// Update user details ✔
//it can be use for updating user profile details like name, phone, address, email, image_url
router.post("/update", upload.single("image"), updateUser);


router.post("/getUserInformation", getUserInformation);







// admin access routes
//magdagdag ka mamaya ng admin for secure langs
router.post("/getAllUsersAccount", getAllUsersAccount);

router.post("/updateUserRole", updateUser);

router.post("/updateUser", adminUpdateUserController);
export default router;