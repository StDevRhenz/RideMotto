import { Router } from "express";
import { getCompanyLocationController } from "../controllers/getCompanyLocation.controller";
import { requestAssistanceController } from "../controllers/requestAssistance.controller";

const router = Router();

router.post("/getCompanyLocation", getCompanyLocationController);

router.post("/requestAssistance", requestAssistanceController);


export default router;