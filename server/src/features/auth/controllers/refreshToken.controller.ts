import { Request, Response } from "express";
import { refreshToken } from "../services/refreshToken.service";

export const refreshTokenController = async (req: Request, res: Response) => {
  
  const data = await refreshToken(req.body);
  
  if (!data) {
    return res.status(403).json({ 
      message: "Invalid or expired refresh token" 
    });
  }

  return res.json(data);
};