import { createUser, findUserByEmail } from "../repository/user.repository";
import { hashPassword } from "../utils/bcrypt.util";
import { IRegisterRequest } from "../auth.interface";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";


export const register = async (userData: IRegisterRequest) => {

  const existingUser = await findUserByEmail(userData.email);
  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await hashPassword(userData.password);

  const userToInsert = { ...userData, password: hashedPassword };

  const user = await createUser(userToInsert);

  const token = generateToken({ email: user.email, id: user.user_id });
  
  const refreshToken = generateRefreshToken({ email: user.email, id: user.user_id });

  return {
    message: "User registered successfully",
    user: {
      id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      token,
      refreshToken,
    },
  };
};
