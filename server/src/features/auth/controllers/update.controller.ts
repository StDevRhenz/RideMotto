import { Request, Response } from "express";
import { updateUserService } from "../services/update.service";
import { findUserById, findUserByEmail } from "../repository/user.repository";
import { IUpdateUserRequest, IUpdateUserResponse } from "../auth.interface";
import { validationUpdateInput } from "../utils/validation.util";

export const updateUser = async (
  req: Request<{}, {}, IUpdateUserRequest>,
  res: Response<IUpdateUserResponse>
) => {
  try {
    const { id, name, email, phone, address, image_url, password } = req.body;

    if (!id) {
      return res.status(400).json({ message: "User ID is required." });
    }

    const existingUser = await findUserById(id);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found." });
    }

    if (!name && !email && !phone && !address && !image_url && !password) {
      return res.status(400).json({
        message: "No fields to update provided.",
        error: "At least one field must be provided for update.",
      });
    }

    const validation = validationUpdateInput({ name, email, password, phone });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message || "Invalid input data." });
    }
    if (email && email !== existingUser.email) {
      const emailUsed = await findUserByEmail(email);
      if (emailUsed) {
        return res.status(409).json({ message: "Email is already in use by another user." });
      }
    }
    

    // Proceed with update
    const updatedUser = await updateUserService(id, {id, name, email, phone, address, image_url, password});

    return res.status(200).json({
      message: "User updated successfully!",
      user: updatedUser,
    });

  } catch (error: any) {
    return res.status(500).json({ message: "Something went wrong.", error: error.message });
  }
};
