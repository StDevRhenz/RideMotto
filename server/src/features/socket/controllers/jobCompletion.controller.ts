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
      io.emit("job_completed", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        rescueFee: result.data?.rescue_fee ?? 0,        // ✅ backend computed na
        serviceFee: result.data?.service_fee ?? 0,      // ✅ dagdag
        mechanicName: data.mechanicName,
        trackingId: data.trackingId,
        message: "Mechanic has completed the job!",
      });

      io.emit("tracking_status_update", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        status: "Completed",
      });
    } else {
      socket.emit("error", { message: result.message || "Failed to complete job" });
    }
  } catch (error: any) {
    console.error("Error handling job completion:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};
