import { Socket } from "socket.io";
import { handleUserRegister, handleUserDisconnect } from "../controllers/connection.controller";
import { UserRegisterData } from "../socket.interface";

export function registerConnectionHandlers(socket: Socket) {
  // REGISTER USER (customer or mechanic)
  socket.on("user_register", (data: UserRegisterData) => {
    handleUserRegister(socket, data);
  });

  // DISCONNECT
  socket.on("disconnect", (reason: string) => {
    console.log(`❌ User disconnected: ${socket.id} | Reason: ${reason}`);
    handleUserDisconnect(socket);
  });
}

