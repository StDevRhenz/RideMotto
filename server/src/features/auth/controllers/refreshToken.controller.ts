import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { generateToken } from "../utils/jwt.util";

const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET!;

export const refreshToken = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(401).json({ message: "Missing refresh token" });
    return;
  }

  console.log("\nReceived refresh token:", refreshToken);

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET, {
      issuer: "RideMottoBackend",
    }) as jwt.JwtPayload;

    console.log("Refresh token decoded data:", decoded);
    const newAccessToken = generateToken({
      user_id: decoded.user_id,
      email: decoded.email,
      role: decoded.role,
    });
    
    return res.json({
      accessToken: newAccessToken,
      user: {
        user_id: decoded.user_id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role,
      },
    });
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};
