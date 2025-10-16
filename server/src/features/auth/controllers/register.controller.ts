import { Request, Response } from "express";
import { register } from "../services/register.service";

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const role = req.body.role || "customer";

    console.log("Register attempt:", { email, role});

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    
    const result = await register({ role, name, email, password, phone, address });
    console.log("Register result:", result);

    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }
};
