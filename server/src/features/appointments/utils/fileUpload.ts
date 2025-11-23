import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

const uploadDir = path.resolve("uploads/payments");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req: Request, file, cb) => cb(null, uploadDir),
  filename: (_req: Request, file, cb) => cb(null, `payment_${Date.now()}${path.extname(file.originalname)}`),
});

export const upload = multer({ storage });