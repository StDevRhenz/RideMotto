import { Socket } from "socket.io";
import { UserRegisterData } from "../socket.interface";
import { connectionService } from "../services/connection.service";

export const handleUserRegister = async (socket: Socket, data: UserRegisterData) => {
  try {
    await connectionService.registerUser(socket.id, data);
  } catch (error: any) {
    console.error("Error registering user:", error);
    socket.emit("error", { message: "Failed to register user" });
  }
};

export const handleUserDisconnect = async (socket: Socket) => {
  try {
    await connectionService.unregisterUser(socket.id);
  } catch (error: any) {
    console.error("Error unregistering user:", error);
  }
};

