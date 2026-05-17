import { Request, Response } from "express";
import { IRegisterRequest, IRegisterResponse } from "../auth.interface";
import { setupFirstAdminAccount } from "../services/register.service";

export const setupFirstAdmin = async (
  req: Request<{}, {}, IRegisterRequest>,
  res: Response<IRegisterResponse>
) => {
  try {
    const { firstname, lastname, email, password, confirmPassword, phone, address } = req.body;

    const result = await setupFirstAdminAccount({
      firstname,
      lastname,
      email,
      password,
      confirmPassword,
      role: "admin",
      phone,
      address,
    });

    if (result.errors) {
      return res.status(400).json({ message: result.message, errors: result.errors });
    }

    if (result.error) {
      return res.status(409).json(result);
    }

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};