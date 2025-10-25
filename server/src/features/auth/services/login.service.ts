import { findUserByEmail } from "../repository/user.repository";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { comparePasswords } from "../utils/bcrypt.util";
import { ILoginResponse } from "../auth.interface";

const JWT_SECRET = process.env.JWT_SECRET;

export const login = async (email: string, password: string): Promise<ILoginResponse> => {
  if (!JWT_SECRET) {
    return { 
      message: "Internal server error", 
      error: "JWT_SECRET not defined" 
    };
  }

  if (!email || !password) {
    console.log("No Email or Password provided for login");
    return { 
      message: "Email and password are required", 
      // error: "Missing credentials" 
    };
  }

  console.log(`\nAttempting login for email: ${email} and password: ${password}`);

  const user = await findUserByEmail(email);
  if (!user) {
    console.log("User not found");
    return { 
      message: "Invalid email or password", 
      // error: "User not found" 
    };
  }

  const isMatch = await comparePasswords(password, user.password);
  if (!isMatch) {
    console.log("Incorrect password");
    return { 
      message: "Invalid email or password", 
      // error: "Incorrect password" 
    };
  }

  const payload = {
    user_id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return {
    message: "Login successful",
    user: {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      image_url: user.image_url,
      phone: user.phone,
      address: user.address,
      token,
      refreshToken,
    },
  };
  
};
