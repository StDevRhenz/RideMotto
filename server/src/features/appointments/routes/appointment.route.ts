import { Router } from "express";
import { createAppointmentController } from "../controllers/createAppointment.controller";

const router = Router();

router.post("/createAppointment", createAppointmentController );
// router.get("/getAppointmentDetails/:id", );
// router.get("/getAppointmentsByUser/:userId", );

//for admin use only
// router.get("/getAllAppointments", );
// router.patch("/updateAppointmentStatus", );
// router.delete("/deleteAppointment/:id", );


export default router;