import { Router } from "express";

import { loginUser} from "./../controllers/login.controller";
import { registerUser } from "../controllers/register.controller";
import { updateUser } from "../controllers/update.controller";
import { loginRateLimiter } from "../middleware/rateLimiter";
import { verifyJWT } from "../middleware/auth.middleware";
import { refreshToken } from "../controllers/refreshToken.controller";
// import { forgotPassword } from "../controllers/forgotPassword.controller";

const router = Router();

// Public routes

//login
router.post("/login", loginRateLimiter, loginUser);

// Refresh token
router.post("/refresh-token", loginRateLimiter, refreshToken);

// Register
router.post("/register", loginRateLimiter, registerUser);

// Update user details
//it can be use for updating user profile details like name, phone, address, email, image_url
router.put("/update", loginRateLimiter, verifyJWT, updateUser);


// Forgot password
// router.get("/forgot-password", loginRateLimiter, forgotPassword);



export default router;