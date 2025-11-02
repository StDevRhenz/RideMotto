import { Router } from "express";
import { deleteServicesController } from "../controllers/deleteServices.controller";
import { updateServicesController } from "../controllers/updateServices.controller";
import { selectServiceController } from "../controllers/selectServices.controller";
import { addServiceController } from "../controllers/addServices.controller";

const router = Router();

//Public routes

//Add Services

router.post("/addService", addServiceController);

//Delete Services
router.delete("/deleteService", deleteServicesController); //option convert to put

//Update Services
router.put("/updateService", updateServicesController);

//Select All Services
router.get("/selectServices", selectServiceController);

export default router