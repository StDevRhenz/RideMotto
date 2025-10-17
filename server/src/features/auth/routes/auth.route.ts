import { Router } from "express";

import { loginUser} from "./../controllers/login.controller";
import { registerUser } from "../controllers/register.controller";
import { updateUser } from "../controllers/update.controller";
import { loginRateLimiter } from "../middleware/rateLimiter";
import { verifyJWT } from "../middleware/auth.middleware";
import { refreshToken } from "../controllers/refreshToken.controller";

const router = Router();

// Public routes

//login
router.post("/login", loginRateLimiter, loginUser);

// Refresh token
router.post("/refresh-token", refreshToken);

// Register
router.post("/register", registerUser);

// Update user details
//it can be use for updating user profile details like name, phone, address, email, image_url
router.put("/update", verifyJWT, updateUser);



export default router;