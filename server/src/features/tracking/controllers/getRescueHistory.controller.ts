import { Request, Response } from "express";
import { getRescueHistoryService } from "../services/getRescueHistory.service";

export async function getRescueHistoryController(req: Request, res: Response): Promise<void> {
  try {
    const { customer_id } = req.body;
    const response = await getRescueHistoryService({ customer_id });

    res.status(200).json({ success: true, ...response });
  } catch (error: any) {
    console.error("Error in getRescueHistoryController:", error);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message, data: [] });
  }
}
