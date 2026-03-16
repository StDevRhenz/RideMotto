import { Request, Response } from "express";
import { getActiveJobsForAdmin } from "../../socket/repository/tracking.repository";

export const getActiveJobsController = async (_req: Request, res: Response) => {
  try {
    const jobs = await getActiveJobsForAdmin();
    return res.status(200).json({
      success: true,
      message: "Active jobs retrieved",
      data: jobs,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch active jobs",
      data: [],
    });
  }
};
