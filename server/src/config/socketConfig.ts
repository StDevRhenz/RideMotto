import { Server as SocketIOServer } from "socket.io";
import { Server as HttpServer } from "http";
import { socketAuthMiddleware } from "../features/socket/middleware/socketAuth.middleware";
import { registerConnectionHandlers } from "../features/socket/handlers/connection.handler";
import { registerCustomerHandlers } from "../features/socket/handlers/customer.handler";
import { registerMechanicHandlers } from "../features/socket/handlers/mechanic.handler";

let io: SocketIOServer;

export const initializeSocket = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Apply authentication middleware (currently disabled, can be enabled later)
  // io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // Register all handlers
    registerConnectionHandlers(socket);
    registerCustomerHandlers(socket, io);
    registerMechanicHandlers(socket, io);
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error("Socket.IO not initialized!");
  }
  return io;
};
