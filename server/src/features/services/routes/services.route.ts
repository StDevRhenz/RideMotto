import { Router } from "express";
import { deleteServicesController } from "../controllers/deleteServices.controller";
import { updateServicesController } from "../controllers/updateServices.controller";
import { selectServiceController } from "../controllers/selectServices.controller";
import { addServiceController } from "../controllers/addServices.controller";

const router = Router();



//Public routes

//Add Services

router.post("/add", addServiceController);

//Delete Services
router.post("/delete", deleteServicesController); //option convert to put

//Update Services
router.post("update", updateServicesController);

//Select All Services
router.post("/select", selectServiceController);

export default router