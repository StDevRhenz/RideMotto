import app from "./app";
import { connectDB } from "./config/db";
import { config } from "dotenv";
import http from "http";
import { initSocketServer } from "./config/socketServer";

config();
const PORT = process.env.PORT;

async function startServer() {
  try {
    await connectDB();

    // Create HTTP server for Express + Socket.IO
    const server = http.createServer(app);

    // Initialize Socket.IO with the HTTP server
    const io = initSocketServer(server);

    server.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT} ✔`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
