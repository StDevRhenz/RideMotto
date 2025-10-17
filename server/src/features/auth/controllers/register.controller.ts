import { Request, Response } from "express";
import { register } from "../services/register.service";
import { validationRegisterInput } from "../utils/validation.util";


export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const role = req.body.role || "customer";

    const validation = validationRegisterInput({ name, email, password, phone });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    console.log("Register attempt:", { email, role });

    try {
      const result = await register({ role, name, email, password, phone, address });
      console.log("Register result:", result);
      res.status(201).json(result);
    } catch (error: any) {
      if (error.message === "User already exists") {
        return res.status(400).json({ message: error.message });
      }
    }
  } catch (error: any) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }

};
