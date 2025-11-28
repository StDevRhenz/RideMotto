import { io, Socket } from "socket.io-client";
import IP_ADDRESS from "./IpAddress";
import { generateClientId } from "../utils/generateClientId";

const SOCKET_URL = `${IP_ADDRESS}`;
let socket: Socket | null = null;
const clientId = generateClientId();

/**
 * Initialize socket connection
 * Returns existing socket if already connected
 */
export const initSocket = (): Socket => {
  // If socket already exists and is connected, return it
  if (socket?.connected) {
    return socket;
  }

  // Create new socket connection
  socket = io(SOCKET_URL, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    query: { clientId },
  });

  // Log connection events
  socket.on("connect", () => {
    console.log("✅ Socket connected! ClientId:", clientId);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected");
  });

  socket.on("error", (error) => {
    console.error("❌ Socket error:", error);
  });

  return socket;
};

/**
 * Get the current socket instance
 * Throws error if socket is not initialized
 */
export const getSocket = (): Socket => {
  if (!socket) {
    throw new Error("Socket not initialized! Call initSocket() first.");
  }
  return socket;
};

/**
 * Disconnect socket (useful for cleanup)
 */
export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
