import { Router } from "express";
import { createAppointmentController } from "../controllers/createAppointment.controller";
import { getAppointmentUserController } from "../controllers/getAppointmentUser.controller";

const router = Router();

router.post("/createAppointment", createAppointmentController );

router.get("/getAppointmentDetails", getAppointmentUserController);

//for admin use only
// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );


export default router;