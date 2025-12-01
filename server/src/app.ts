import express from "express";
import cors from "cors";
import routes from "./routes";

import morgan from "morgan";
// import helmet from "helmet";
import path from "path";

const app = express();

// Security headers
// app.use(helmet({
//   crossOriginResourcePolicy: { policy: "cross-origin" }
// }));

// Logging
app.use(morgan("dev"));

// Enable CORS
app.use(cors());

// Parse JSON
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use("/api", routes);

//for test purposes ng admin
app.get("/ping", (req, res) => {
  res.status(200).json({ message: "pong" });
});

export default app;
