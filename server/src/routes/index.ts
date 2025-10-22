import { Router } from "express";

import AuthRoute from "../features/auth/routes/auth.route";
import ServicesRoute from "../features/services/routes/services.route"

const router = Router();

router.use("/auth", AuthRoute);

router.use("/services", ServicesRoute);

export default router;
