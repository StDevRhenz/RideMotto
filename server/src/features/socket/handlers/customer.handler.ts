import { Socket, Server as SocketIOServer } from "socket.io";
import { handleCustomerRequest } from "../controllers/customerRequest.controller";
import { handleLocationUpdate } from "../controllers/locationUpdate.controller";
import { handleCancelRequest } from "../controllers/cancelRequest.controller";
import { CustomerRequestData, LocationUpdateData, CancelRequestData } from "../socket.interface";

export function registerCustomerHandlers(socket: Socket, io: SocketIOServer) {
  // CUSTOMER: Send location request
  socket.on("customer_request", (data: CustomerRequestData) => {
    handleCustomerRequest(socket, io, data);
  });

  // CUSTOMER: Send location update
  socket.on("send_location", (data: LocationUpdateData) => {
    if (data.role === "customer") {
      handleLocationUpdate(socket, io, data);
    }
  });

  // CUSTOMER: Cancel request
  socket.on("cancel_request", (data: CancelRequestData) => {
    handleCancelRequest(socket, io, data);
  });
}

