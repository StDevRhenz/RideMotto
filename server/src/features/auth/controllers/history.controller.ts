import { Request, Response } from "express";
import { getUserHistoryServices } from "../services/history.service";
import { IHistoryResponse } from "../auth.interface";
import { IHistoryRequest } from "../auth.interface";


export const history = async (req: Request<{}, {}, IHistoryRequest>, res: Response) => {
  try {
    const { user_id } = req.body;

    const result = await getUserHistoryServices({ user_id });

    if (!result) {
      return res.status(404).json({
        success: false,
        error: "No history",
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("History endpoint error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch user history",
    });
  }
};