import { io, Socket } from "socket.io-client";
import IP_ADDRESS from "./IpAddress";
import { generateClientId } from "../utils/generateClientId";

const SOCKET_URL = `${IP_ADDRESS}`;
let socket: Socket | null = null;
const clientId = generateClientId();


export const initSocket = (): Socket => {
  // Case 1: May socket na at connected — return existing
  if (socket?.connected) {
    return socket;
  }

  // Case 2: May socket na pero disconnected — reconnect, huwag gumawa ng bago
  // Ito yung dating bumabagsak — nagge-generate ng duplicate socket instance
  if (socket && !socket.connected) {
    socket.connect();
    return socket;
  }

  // Case 3: Wala pang socket — gumawa ng bago
  socket = io(SOCKET_URL, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    query: { clientId },
  });

  socket.on("connect", () => {
    console.log("Socket connected! ClientId:", clientId);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  socket.on("error", (error) => {
    console.error("Socket error:", error);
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