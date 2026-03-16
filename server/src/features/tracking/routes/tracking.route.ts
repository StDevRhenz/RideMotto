import { Router } from "express";
import { getCompanyLocationController, getPaymentTrackingbyIdController } from "../controllers/getCompanyLocation.controller";
import { requestAssistanceController } from "../controllers/requestAssistance.controller";
import { getNeedRescueController } from "../controllers/getNeedRescue.controller";
import { getActiveMechanicsController } from "../controllers/getActiveMechanics.controller";
import { getActiveJobsController } from "../controllers/getActiveJobs.controller";
import { getRecentRescuesController } from "../controllers/getRecentRescues.controller";
// import { getActiveTracking } from "../controllers/getActiveTracking.controller";
import { getRescueHistoryController } from "../controllers/getRescueHistory.controller";
import { upload } from "../utils/fileUploads";

const router = Router();

router.get("/need-rescue", getNeedRescueController);
router.get("/active-mechanics", getActiveMechanicsController);
router.get("/active-jobs", getActiveJobsController);
router.get("/recent-rescues", getRecentRescuesController);
router.post("/getCompanyLocation", getCompanyLocationController);

// router.post("/requestAssistance", requestAssistanceController);

router.post("/getPaymentTrackingbyId", getPaymentTrackingbyIdController);
// router.get("/getActiveTracking", getActiveTracking);
router.post("/getUserRescueHistory", getRescueHistoryController);

router.post("/requestAssistance", upload.single("image"), requestAssistanceController);

export default router;