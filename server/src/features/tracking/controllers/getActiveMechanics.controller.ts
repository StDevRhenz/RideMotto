import { Request, Response } from "express";
import { getActiveMechanicsWithUserInfo } from "../../socket/repository/socketSession.repository";

export const getActiveMechanicsController = async (_req: Request, res: Response) => {
  try {
    const mechanics = await getActiveMechanicsWithUserInfo();
    return res.status(200).json({
      success: true,
      message: "Active mechanics retrieved",
      data: mechanics,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch active mechanics",
      data: [],
    });
  }
};
