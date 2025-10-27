import { createUser, findUserByEmail } from "../repository/user.repository";
import { hashPassword } from "../utils/bcrypt.util";
import { IRegisterRequest, IRegisterResponse } from "../auth.interface";
import { generateToken, generateRefreshToken } from "../utils/jwt.util";
import { validationRegisterInput } from "../utils/validation.util";
import { error } from "console";


export const register = async (userData: IRegisterRequest): Promise<IRegisterResponse> => {
  const { email, firstname, lastname, password, confirmPassword, role, phone, address } = userData;

  console.log(`\nRegistering user with data: ${JSON.stringify(userData)}`);

  const validation = validationRegisterInput({ email, firstname, lastname, password, confirmPassword });

  if (!validation.valid) {
    return { 
      message: validation.message,
      error: validation.message
    };
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return { 
      message: "User already exists",
      error: "User already exists"
    };
  }

  const hashedPassword = await hashPassword(password);

  const userToInsert = { ...userData, password: hashedPassword };

  const createdUser = await createUser(userToInsert);

  console.log(`User ${email} registered successfully`);

  const token = generateToken({ email: email, id: createdUser.user!.user_id });
  const refreshToken = generateRefreshToken({ email: email, id: createdUser.user!.user_id });




  return {
  message: "Your account has been created successfully.",
  user: {
    user_id: createdUser.user!.user_id,
    firstname: createdUser.user!.firstname,
    lastname: createdUser.user!.lastname,
    userName: `${createdUser.user!.firstname} ${createdUser.user!.lastname}`,
    email: createdUser.user!.email,
    role: createdUser.user!.role,
    phone: createdUser.user!.phone,
    address: createdUser.user!.address,
    image_url: createdUser.user!.image_url,
    specialty: createdUser.user!.specialty,
    token,
    refreshToken,
  },
};
};
