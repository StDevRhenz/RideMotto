import { Request, Response } from "express";
import { getNeedRescueTrackings } from "../../socket/repository/tracking.repository";

export const getNeedRescueController = async (_req: Request, res: Response) => {
  try {
    const trackings = await getNeedRescueTrackings();
    return res.status(200).json({
      success: true,
      message: "Need-rescue trackings retrieved",
      data: trackings,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch need-rescue trackings",
      data: [],
    });
  }
};
