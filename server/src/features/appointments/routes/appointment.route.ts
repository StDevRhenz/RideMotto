import { Router } from "express";
import { createAppointmentController } from "../controllers/createAppointment.controller";
import { getAllAppointmentsController, getAppointmentUserHistoryController } from "../controllers/getAppointmentUser.controller";
import { requestCancellationController } from "../controllers/requestCancellation.controller";
import { updateAppointmentController } from "../controllers/updateAppointment.controller";
import { upload } from "../utils/fileUpload";
const router = Router();

router.post("/createAppointment", upload.single('proof_image'), createAppointmentController);

router.post("/getUserHistory", getAppointmentUserHistoryController);

router.post("/requestCancellation", requestCancellationController);

//for admin use only
router.post("/updateAppointment", updateAppointmentController );

//for mechanic use only
router.post("/getAllAppointments", getAllAppointmentsController );



// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );


export default router;