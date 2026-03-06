import { Socket, Server as SocketIOServer } from "socket.io";
import { FinishJobData } from "../socket.interface";
import { jobCompletionService } from "../services/jobCompletion.service";

export const handleJobCompletion = async (
  socket: Socket,
  io: SocketIOServer,
  data: FinishJobData
) => {
  try {
    const result = await jobCompletionService.processCompletion(socket.id, data);

    if (result.success) {
      // Notify customer
      io.emit("job_completed", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        paymentMethod: data.paymentMethod, // Idagdag ito
        paymentStatus: data.paymentStatus, // Idagdag ito
        rescueFee: data.rescueFee, // Idagdag ito
        mechanicName: data.mechanicName, // Idagdag ito
        // trackinId: data.trackingId, // Idagdag ito
        trackingId: data.trackingId,
        message: "Mechanic has completed the job!",
      });

      // Also emit status update (completed)
      io.emit("tracking_status_update", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        status: "Completed",
      });
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to complete job" 
      });
    }
  } catch (error: any) {
    console.error("Error handling job completion:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};

