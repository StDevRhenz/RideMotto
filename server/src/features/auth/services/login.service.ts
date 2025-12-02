import { findUserByEmail, getUserById } from "../repository/user.repository";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { comparePasswords } from "../utils/bcrypt.util";
import { getUserRequest, ILoginRequest, ILoginResponse } from "../auth.interface";

const JWT_SECRET = process.env.JWT_SECRET;

export const login = async (userData: ILoginRequest ): Promise<ILoginResponse> => {
  if (!JWT_SECRET) {
    return { 
      message: "Internal server error", 
      error: "JWT_SECRET not defined" 
    };
  }

  const { email, password } = userData;
  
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
  
  if( user.role === 'staff' || user.role === 'admin') {
    return { 
      message: "Your account does not have permission to access this feature.", 
      // error: "Access denied" 
    };
  }

  const token = generateToken({ email: email, id: user.user_id });
  const refreshToken = generateRefreshToken({ email: email, id: user.user_id });

  console.log(`User ${user.firstname} and ${user.lastname} logged in successfully`);
  
  return {
    message: "Login successful",
    user: {
      user_id: user.user_id,
      firstname: user.firstname,
      lastname: user.lastname,
      userName: `${user.firstname} ${user.lastname}`,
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



export const getUserInfoService = async (user_id: number) => {
  if (!user_id) throw new Error("User ID is required");

  const user = await getUserById(user_id);

  if (!user) return null;

  return {
    user_id: user.user_id,
    firstname: user.firstname,
    lastname: user.lastname,
    userName: `${user.firstname} ${user.lastname}`.trim(),
    email: user.email,
    role: user.role,
    phone: user.phone ?? "",
    address: user.address ?? "",
    image_url: user.image_url ?? "",
    specialty: (user as any).specialty ?? undefined,
  };
};