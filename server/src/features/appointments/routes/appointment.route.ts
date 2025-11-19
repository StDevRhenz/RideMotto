import { Router } from "express";
import { createAppointmentController } from "../controllers/createAppointment.controller";
import { getAppointmentUserHistoryController } from "../controllers/getAppointmentUser.controller";
import { requestCancellationController } from "../controllers/requestCancellation.controller";
import { updateAppointmentController } from "../controllers/updateAppointment.controller";

const router = Router();

router.post("/createAppointment", createAppointmentController);

router.post("/getUserHistory", getAppointmentUserHistoryController);

router.post("/requestCancellation", requestCancellationController);

//for admin use only
router.post("/updateAppointment", updateAppointmentController );

// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );


export default router;