import { Request, Response } from "express";
import { requestAssistanceService } from "../services/requestAssistanceService";

export const requestAssistanceController = async (req: Request, res: Response) => {
  try {
    const data = req.body;


    if (req.file) {
      data.problem_image_url = `/uploads/tracking/${req.file.filename}`;
    }

    const requestAssistResult = await requestAssistanceService(data);

    if (!requestAssistResult.success) {
      return res.status(400).json(requestAssistResult);
    }

    return res.status(200).json(requestAssistResult);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to request assistance"
    });
  }
};