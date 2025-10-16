import { Request, Response } from "express";
import { login } from "../services/login.service";
import { ILoginRequest, ILoginResponse } from "../auth.interface";


export const loginUser = async (req: Request<{}, {}, ILoginRequest>, res: Response<ILoginResponse>): Promise<Response<ILoginResponse>> => {
  try {
    const { email, password } = req.body;
    console.log("Login attempt:", { email });

    if (!email || !password) {
      console.log("Login attempt failed: Missing email or password");
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await login(email, password);

    if (!user) {
      console.log("Login failed for email:", email);
      return res.status(401).json({ message: "Invalid email or password" });
    }

    console.log("Login successful for user id:", user.id);

    return res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (error: any) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};
