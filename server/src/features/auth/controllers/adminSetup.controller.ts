import { Request, Response } from "express";
import { hasAdminAccountService } from "../services/getAllUserAccounts.service";

export const getAdminSetupStatus = async (_req: Request, res: Response) => {
  try {
    const hasAdmin = await hasAdminAccountService();

    return res.status(200).json({
      message: "Admin setup status retrieved successfully",
      hasAdmin,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};