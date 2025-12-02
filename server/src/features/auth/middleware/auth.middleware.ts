import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!JWT_SECRET) {
    return res.status(500).json({ message: "Server misconfiguration" });
  }

  if (!authHeader) {
    return res.status(401).json({ valid: false, message: "Token required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "RideMottoBackend",
    }) as jwt.JwtPayload;

    (req as any).user = decoded;

    return res.json({ valid: true, user: decoded });
  } catch (error) {
    //nadaan sa naduga hays, instead of 403, 200 para ung status is always 200 hindi mag error
    return res.status(200).json({ valid: false, message: "Invalid or expired token" });
  }
};
