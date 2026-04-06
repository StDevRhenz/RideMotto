import { Router } from "express";
import { createAppointmentController, createUnavailableDateController } from "../controllers/createAppointment.controller";
import { getAllAppointmentsController, getAppointmentUserHistoryController, getAvailableAppointmentsController, getMechanicHistoryController, getMechanicReservationsController, getUnavailableDatesController } from "../controllers/getAppointmentUser.controller";
import { deleteUnavailableDateController, requestCancellationController } from "../controllers/requestCancellation.controller";
import { updateAppointmentController, updateUnavailableDateController } from "../controllers/updateAppointment.controller";
import { upload } from "../utils/fileUpload";
import { get } from "http";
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

router.post("/createUnavailableDate", createUnavailableDateController);

// delete
router.post("/deleteUnavailableDate/:id", deleteUnavailableDateController);

// update
router.post("/updateUnavailableDate/:id", updateUnavailableDateController);

export default router;

// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );