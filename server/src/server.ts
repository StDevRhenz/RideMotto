import app from "./app";
import { connectDB } from "./config/db";
import { initializeSocket } from "./config/socketConfig";
import { config } from "dotenv";
import { createServer } from "http";

config();
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();
    const httpServer = createServer(app);
    initializeSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT} ✔`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();