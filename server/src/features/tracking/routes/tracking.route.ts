import { Router } from "express";
import { getCompanyLocationController, getPaymentTrackingbyIdController } from "../controllers/getCompanyLocation.controller";
import { requestAssistanceController } from "../controllers/requestAssistance.controller";

const router = Router();

router.post("/getCompanyLocation", getCompanyLocationController);

router.post("/requestAssistance", requestAssistanceController);

router.post("/getPaymentTrackingbyId", getPaymentTrackingbyIdController);

export default router;