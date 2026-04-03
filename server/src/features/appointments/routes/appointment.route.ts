import { Router } from "express";
import { createAppointmentController } from "../controllers/createAppointment.controller";
import { getAllAppointmentsController, getAppointmentUserHistoryController, getAvailableAppointmentsController, getMechanicHistoryController, getMechanicReservationsController, getUnavailableDatesController } from "../controllers/getAppointmentUser.controller";
import { requestCancellationController } from "../controllers/requestCancellation.controller";
import { updateAppointmentController } from "../controllers/updateAppointment.controller";
import { upload } from "../utils/fileUpload";
const router = Router();

router.post("/createAppointment", upload.single('proof_image'), createAppointmentController);

router.post("/getUserHistory", getAppointmentUserHistoryController);

router.post("/requestCancellation", requestCancellationController);

//for admin use only
router.post("/updateAppointment", updateAppointmentController );

//for admin use only
router.post("/getAllAppointments", getAllAppointmentsController );

//for mechanic use only
// router.post("/getAllAppointments/:id", getMechanicAppointmentsController );

router.post("/getMechanicReservations/:id", getMechanicReservationsController);

router.post("/getMechanicHistory/:id", getMechanicHistoryController);

router.post("/getAvailableAppointments", getAvailableAppointmentsController);

router.get("/getUnavailableDates", getUnavailableDatesController);
// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );


export default router;