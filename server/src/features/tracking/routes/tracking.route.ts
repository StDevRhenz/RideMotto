import { Router } from "express";
import { getCompanyLocationController, getPaymentTrackingbyIdController } from "../controllers/getCompanyLocation.controller";
import { requestAssistanceController } from "../controllers/requestAssistance.controller";
// import { getActiveTracking } from "../controllers/getActiveTracking.controller";
import { getRescueHistoryController } from "../controllers/getRescueHistory.controller";
import { upload } from "../utils/fileUploads";

const router = Router();

router.post("/getCompanyLocation", getCompanyLocationController);

// router.post("/requestAssistance", requestAssistanceController);

router.post("/getPaymentTrackingbyId", getPaymentTrackingbyIdController);
// router.get("/getActiveTracking", getActiveTracking);
router.post("/getUserRescueHistory", getRescueHistoryController);

router.post("/requestAssistance", upload.single("image"), requestAssistanceController);

export default router;