import { Router } from "express";

import AuthRoute from "../features/auth/routes/auth.route";

const router = Router();

router.use("/auth", AuthRoute);

export default router;
