import SocketIOClient from "socket.io-client";
import IP_ADDRESS from "./IpAddress";
import { generateClientId } from "../utils/generateClientId";

const SOCKET_URL = `${IP_ADDRESS}`;
let socket: any = null;
let clientId = generateClientId();

export const initSocket = () => {
  console.log("Connecting sa Socket.IO server sa:", SOCKET_URL);
  if (socket) return socket;

  socket = SocketIOClient(SOCKET_URL, {
    transports: ["websocket"],
    reconnection: true,
    query: { clientId } // send to server
  });

  socket.on("connect", () => {
    console.log("Socket.IO connected!");
    console.log("userSocketId:", clientId, " ✔");
  });

  socket.on("disconnect", (reason: string) => {
    console.log("Socket.IO disconnected:", reason);
  });

  socket.on("connect_error", (err: any) => {
    console.error("Socket.IO connection error:", err);
  });

  socket.on("message", (data: any) => {
    console.log("Mensahe mula sa server:", data);
  });

  return socket;
};
