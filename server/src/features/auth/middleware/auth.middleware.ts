import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined");
    return res.status(500).json({ message: "Internal server error" });
  }


  if (!authHeader) {
    return res.status(401).json({ message: "Token required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token, 
      JWT_SECRET, 
      {
        algorithms: ["HS256"],
        issuer: "RideMottoBackend"
      });

    (req as any).user = decoded;
    next();
    
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
