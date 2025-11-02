import app from "./app";
import { connectDB } from "./config/db";
import { config } from "dotenv";

config();
const PORT = process.env.PORT;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT} ✔`);
      console.log(`Pwede ka na mag start`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
