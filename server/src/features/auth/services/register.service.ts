import { createUser, findUserByEmail } from "../repository/user.repository";
import { hashPassword } from "../utils/bcrypt.util";
import { IRegisterRequest, IRegisterResponse } from "../auth.interface";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { validationRegisterInput } from "../utils/validation.util";


export const register = async (userData: IRegisterRequest): Promise<IRegisterResponse> => {

  const { name, email, password, role, phone, address } = userData;

  if (!name || !email || !password) {
    return { message: "Name, email, and password are required" };
  }

  const validation = validationRegisterInput({ name, email, password, phone });

  if (!validation.valid) {
    return { message: validation.message };
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return { message: "User already exists" };
  }

  const hashedPassword = await hashPassword(password);

  const userToInsert = { ...userData, password: hashedPassword };

  const user = await createUser(userToInsert);

  console.log(`User ${email} registered successfully`);

  const token = generateToken({ email: user.email, id: user.user_id });
  
  const refreshToken = generateRefreshToken({ email: user.email, id: user.user_id });

  return {
    message: "User registered successfully",
    user: {
      user_id: user.user_id,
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
