import { Request, Response } from "express";
import { register } from "../services/register.service";
import { IRegisterRequest, IRegisterResponse } from "../auth.interface";

export const registerUser = async (req: Request<{}, {}, IRegisterRequest>, res: Response<IRegisterResponse>) => {
  try {
    const { firstname, lastname, email, password, confirmPassword, phone, address } = req.body;
    const role = req.body.role || "customer";

    const result = await register({ firstname, lastname, email, password, confirmPassword, role, phone, address });

    if (result.errors) {
      return res.status(400).json({ message: result.message, errors: result.errors });
    }

    if (result.error) {
      return res.status(401).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    res.status(500).json({
      message: "Something went wrong",
      // error: error.message
    });
  }

};
