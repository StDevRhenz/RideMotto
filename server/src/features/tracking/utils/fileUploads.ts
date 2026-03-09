import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

// Correct directory
const uploadDir = path.resolve("uploads/tracking");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req: Request, file, cb) => cb(null, uploadDir),

  filename: (_req: Request, file, cb) =>
    cb(null, `tracking_${Date.now()}${path.extname(file.originalname)}`),
});

export const upload = multer({ storage });