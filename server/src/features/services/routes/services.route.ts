import { Router } from "express";
import { deleteServicesController } from "../controllers/deleteServices.controller";
import { updateServicesController } from "../controllers/updateServices.controller";
import { selectServiceController } from "../controllers/selectServices.controller";
import { addServiceController } from "../controllers/addServices.controller";
import { upload } from "../utils/fileUpload";

const router = Router();

//Public routes

//Add Services

router.post("/addService", upload.single("image"), addServiceController);

//Delete Services
router.delete("/deleteService", deleteServicesController); //option convert to put

//Update Services
router.put("/updateService", upload.single("image"), updateServicesController);

//Select All Services
router.get("/selectServices", selectServiceController);

export default router
