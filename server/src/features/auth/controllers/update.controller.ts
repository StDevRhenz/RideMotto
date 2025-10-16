import { Request, Response } from "express";
import { updateUserService } from "../services/update.service";

export const updateUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const email = req.body.email;
    const name = req.body.name;
    const phone = req.body.phone;
    const address = req.body.address;
    const image_url = req.body.image_url;

    console.log("Update attempt for user ID:", userId);

    if (!name && !phone && !address && !image_url && !email) {
      return res.status(400).json({ message: "Please provide at least one field to update." });
    }

    const updatedUser = await updateUserService(userId, { name, phone, address, image_url, email });
    console.log("Update successful for user ID:", userId);

    res.status(200).json({
      message: "User updated successfully!",
      user: updatedUser,
    });
  } catch (error: any) {
    res.status(500).json({
      message: "Something went wrong. Please try again later.",
      error: error.message,
    });
  }
};
