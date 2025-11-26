import { Request, Response } from "express";
import { getAllUsersService } from "../services/getAllUserAccounts.service";

export const getAllUsersAccount = async (req: Request, res: Response) => {
  try {
    // Placeholder logic for fetching all user accounts
    const users = await getAllUsersService();
    return res.status(200).json({ 
      message: "User accounts retrieved successfully", 
      data: users 
    });

  } catch (error: any) {
    return res.status(500).json({ 
      message: "Something went wrong", 
    });
  }
};