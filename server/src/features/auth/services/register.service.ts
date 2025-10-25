import { createUser, findUserByEmail } from "../repository/user.repository";
import { hashPassword } from "../utils/bcrypt.util";
import { IRegisterRequest, IRegisterResponse } from "../auth.interface";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { validationRegisterInput } from "../utils/validation.util";


export const register = async (userData: IRegisterRequest): Promise<IRegisterResponse> => {

  const { name, email, password, confirmPassword, role, phone, address } = userData;

  // if (!name || !email || !password || !confirmPassword) {
  //   return { message: "Please fill out all required fields." };
  // }

  console.log(`\nRegistering user with data: ${JSON.stringify(userData)}`);

  if (password !== confirmPassword) {
    return { message: "Passwords do not match." };
  }

  const validation = validationRegisterInput({ name, email, password, confirmPassword });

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
    message: "Your account has been created successfully.",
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
