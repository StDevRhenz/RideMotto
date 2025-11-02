import { Request, Response } from "express";
import { login } from "../services/login.service";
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
