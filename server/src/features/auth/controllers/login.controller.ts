import { Request, Response } from "express";
import { getUserInfoService, login } from "../services/login.service";
import { ILoginRequest, ILoginResponse } from "../auth.interface";

export const loginUser = async (req: Request<{}, {}, ILoginRequest>, res: Response<ILoginResponse>): Promise<Response<ILoginResponse>> => {
  try {
    const { email, password } = req.body;

    const result = await login({ email, password });

    if (result.error) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);

  } catch (error: any) {
    return res.status(500).json({ 
      message: "Something went wrong", 
      // error: error.message
    });
  }
};

//for getting user information per id
export const getUserInformation = async (req: Request, res: Response) => {
  try {
    const { user_id } = req.body;

    const user = await getUserInfoService(Number(user_id));

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      message: "User info retrieved successfully",
      user,
    });
  } catch (error: any) {
    console.error("getUserInformation error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};