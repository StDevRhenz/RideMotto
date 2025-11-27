import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";

export const initSocketServer = (server: HttpServer) => {
  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    const clientId = socket.handshake.query.clientId;
    console.log(`May bagong user na nakakonekta ✔ ClientID: ${clientId}`);

    socket.on("disconnect", () => {
      console.log(`Disconnected ClientID: ${clientId}`);
    });
  });

  console.log("Socket.IO server nakahanda na ✔");
  return io;
};
