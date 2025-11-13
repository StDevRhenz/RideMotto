import express from "express";
import cors from "cors";
import routes from "./routes";

import morgan from "morgan";
import helmet from "helmet";
import path from "path";

const app = express();

// Security headers
app.use(helmet());

// Logging
app.use(morgan("dev"));

// Enable CORS
app.use(cors());

// Parse JSON
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use("/api", routes);

app.get('/test-image', (req, res) => {
  res.sendFile(path.join(__dirname, '../uploads/services/underbone_service.png'));
});

export default app;
