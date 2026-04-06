import { Request, Response } from "express";
import { getRecentRescuesForAdmin } from "../../socket/repository/tracking.repository";

export const getRecentRescuesController = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const rescues = await getRecentRescuesForAdmin(limit);
    return res.status(200).json({
      success: true,
      message: "Recent rescues retrieved",
      data: rescues,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch recent rescues",
      data: [],
    });
  }
};
