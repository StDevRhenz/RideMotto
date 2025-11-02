import { Router } from "express";

import AuthRoute from "../features/auth/routes/auth.route";
import ServicesRoute from "../features/services/routes/services.route"
import ProductsRoute from "../features/products/routes/products.route"

const router = Router();

router.use("/auth", AuthRoute);

router.use("/services", ServicesRoute);

router.use("/products", ProductsRoute);

// router.use("/appointments", );

// router.use("/tracking", );

export default router;
