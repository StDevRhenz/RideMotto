import express from "express";
import cors from "cors";
import routes from "./routes";

import morgan from "morgan";
import helmet from "helmet";

const app = express();

// Security headers
app.use(helmet());

// Logging
app.use(morgan("dev"));

// Enable CORS
app.use(cors());

// Parse JSON
app.use(express.json());

// Routes
app.use("/api", routes);

export default app;
