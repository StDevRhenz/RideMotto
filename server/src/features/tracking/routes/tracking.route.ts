import { Router } from "express";
import { getCompanyLocationController, getPaymentTrackingbyIdController } from "../controllers/getCompanyLocation.controller";
import { requestAssistanceController } from "../controllers/requestAssistance.controller";
// import { getActiveTracking } from "../controllers/getActiveTracking.controller";

const router = Router();

router.post("/getCompanyLocation", getCompanyLocationController);

router.post("/requestAssistance", requestAssistanceController);

router.post("/getPaymentTrackingbyId", getPaymentTrackingbyIdController);

// router.get("/getActiveTracking", getActiveTracking);

export default router;