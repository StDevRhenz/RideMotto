import { Request, Response } from "express";
import { adminUpdateUserService, updateUserService } from "../services/update.service";
import { IUpdateUserRequest, IUpdateUserResponse } from "../auth.interface";

export const updateUser = async (req: Request<{}, {}, IUpdateUserRequest>, res: Response<IUpdateUserResponse>) => {
  try {
    const file = req.file;
    const image_url = file ? `/uploads/profiles/${file.filename}` : req.body.image_url;

    const { user_id, firstname, lastname, email, phone, address, password, role, specialty } = req.body;

    const result = await updateUserService(user_id, {
      user_id,
      firstname,
      lastname,
      email,
      phone,
      address,
      password,
      image_url,
      role,
      specialty,
    });

    if(result.message === "User not found.") {
      return res.status(404).json(result);
    }

    if(result.message === "Email is already in use.") {
      return res.status(409).json(result);
    }

    if (result.error) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);

  } catch (error: any) {
    return res.status(500).json({ 
      message: "Something went wrong.", 
      error: error.message 
    });
  }
};

export const adminUpdateUserController = async (req: Request, res: Response) => {
  try {
    const result = await adminUpdateUserService(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "an unexpected server error occurred" });
  }
};
