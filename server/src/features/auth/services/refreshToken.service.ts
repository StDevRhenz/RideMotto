import jwt from "jsonwebtoken";
import { generateToken } from "../utils/jwt.util";
import { IrefreshTokenRequest, IrefreshTokenResponse } from "../auth.interface";
import { findUserById } from "../repository/user.repository";

const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET!;

export const refreshToken = async (
  request: IrefreshTokenRequest
): Promise<IrefreshTokenResponse | null> => {
  try {
    const decoded = jwt.verify(request.refreshToken, REFRESH_SECRET, {
      issuer: "RideMottoBackend",
    }) as jwt.JwtPayload;

    console.log("Refresh token decoded data:", decoded);

    // console.log(decoded.user_id);

    const user = await findUserById(decoded.id);

    if (!user) {
      throw new Error("User not found");
    }

    const newAccessToken = generateToken({
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    });
    console.log("New access token generated:", newAccessToken, user);

    return {
      accessToken: newAccessToken,
      user: {
        user_id: user.user_id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        role: user.role,
        image_url: user.image_url,
        phone: user.phone,
        address: user.address,
        specialty: user.specialty,
        token: newAccessToken,
        refreshToken: request.refreshToken,
      },
    };
  } catch (error: any) {
    console.error("Error refreshing token:", error);
    return { accessToken: "", user: { ...error, token: "", refreshToken: "" }, error: error.message };
  }
};
