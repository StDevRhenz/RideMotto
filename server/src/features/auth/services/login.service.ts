import { findUserByEmail } from "../repository/user.repository";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { comparePasswords } from "../utils/bcrypt.util";
import { ILoginResponse } from "../auth.interface";

const JWT_SECRET = process.env.JWT_SECRET;

export const login = async (email: string, password: string): Promise<ILoginResponse['user'] | null> => {
  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined");
    throw new Error("Internal server error");
  }

  console.log("Attempting to login user with email:", email);
  console.log("Provided password:", password);
  
  const user = await findUserByEmail(email);

  if(!user){
    console.log("Login failed: Wala sa database ang email");
    return null;
  }

  const isMatch = await comparePasswords(password, user.password);

  if (!isMatch) {
    console.log("Login failed: Mali ang password");
    return null;
  }

  const payload = {
    id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);



  return {
    id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role,
    image_url: user.image_url,
    phone: user.phone,
    address: user.address,
    token,
    refreshToken
  };
  
}
