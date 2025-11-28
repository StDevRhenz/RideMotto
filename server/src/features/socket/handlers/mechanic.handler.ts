import { Socket, Server as SocketIOServer } from "socket.io";
import { handleMechanicAccept } from "../controllers/mechanicAccept.controller";
import { handleLocationUpdate } from "../controllers/locationUpdate.controller";
import { handleJobCompletion } from "../controllers/jobCompletion.controller";
import { handleStatusUpdate } from "../controllers/statusUpdate.controller";
import { MechanicAcceptData, LocationUpdateData, FinishJobData, UpdateStatusData } from "../socket.interface";

export function registerMechanicHandlers(socket: Socket, io: SocketIOServer) {
  // MECHANIC: Accept job
  socket.on("accept_job", (data: MechanicAcceptData) => {
    handleMechanicAccept(socket, io, data);
  });

  // MECHANIC: Send location update
  socket.on("send_location", (data: LocationUpdateData) => {
    if (data.role === "mechanic") {
      handleLocationUpdate(socket, io, data);
    }
  });

  // MECHANIC: Finish job
  socket.on("finish_job", (data: FinishJobData) => {
    handleJobCompletion(socket, io, data);
  });

  // MECHANIC: Update status (en route, arrived, completed)
  socket.on("update_status", (data: UpdateStatusData) => {
    handleStatusUpdate(socket, io, data);
  });
}

