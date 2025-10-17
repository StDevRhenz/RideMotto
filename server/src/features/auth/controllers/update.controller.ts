import { Request, Response } from "express";
import { updateUserService } from "../services/update.service";
import { IUpdateUserRequest, IUpdateUserResponse } from "../auth.interface";
import { validationUpdateInput } from "../utils/validation.util";

export const updateUser = async (
  req: Request<{}, {}, IUpdateUserRequest>,
  res: Response<IUpdateUserResponse>
) => {
  try {
    const userId = (req as any).user.id;

    const { name, email, phone, address, image_url, password } = req.body;

    console.log("Update attempt for user ID:", userId);
    

    if (!name && !email && !phone && !address && !image_url && !password) {
      return res.status(400).json({
        message: "No fields to update provided.",
        error: "At least one field must be provided for update.",
      });
    }

    const validation = validationUpdateInput({ name, email, password, phone });

    if (!validation.valid) {
      return res.status(400).json({
        message: validation.message || "Invalid input data.",
      });
    }

    const updatedUser = await updateUserService(userId, { name, email, phone, address, image_url, password });

    console.log("Update successful for user ID:", userId);

    return res.status(200).json({
      message: "User updated successfully!",
      user: updatedUser,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
      error: error.message,
    });
  }
};
