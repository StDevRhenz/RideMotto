import { createUser, findUserByEmail, getUserCountByRole } from "../repository/user.repository";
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
      error: validation.message,
      errors: (validation as any).errors || undefined,
    };
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return { 
      message: "User already exists",
      error: "User already exists",
      errors: { email: 'User with this email already exists.' },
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

export const setupFirstAdminAccount = async (userData: IRegisterRequest & { passwordAlreadyHashed?: boolean }): Promise<IRegisterResponse> => {
  const existingAdminCount = await getUserCountByRole("admin");

  if (existingAdminCount > 0) {
    return {
      message: "Admin account already exists",
      error: "Admin account already exists",
    };
  }

  const { email, firstname, lastname, password, confirmPassword, phone, address, passwordAlreadyHashed } = userData;

  if (!passwordAlreadyHashed) {
    const validation = validationRegisterInput({ email, firstname, lastname, password, confirmPassword });
    if (!validation.valid) {
      return {
        message: validation.message,
        error: validation.message,
        errors: (validation as any).errors || undefined,
      };
    }
  } else {
    if (!email?.trim() || !firstname?.trim() || !lastname?.trim() || !password) {
      return {
        message: "Validation failed",
        error: "Validation failed",
      };
    }
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    return {
      message: "User already exists",
      error: "User already exists",
      errors: { email: 'User with this email already exists.' },
    };
  }

  const hashedPassword = (userData as IRegisterRequest & { passwordAlreadyHashed?: boolean }).passwordAlreadyHashed
    ? password
    : await hashPassword(password);
  const userToInsert = {
    firstname,
    lastname,
    email,
    password: hashedPassword,
    role: "admin" as const,
    phone,
    address,
  };

  const createdUser = await createUser(userToInsert);

  console.log(`First admin account ${email} created successfully`);

  const token = generateToken({ email, id: createdUser.user!.user_id });
  const refreshToken = generateRefreshToken({ email, id: createdUser.user!.user_id });

  return {
    message: "First admin account has been created successfully.",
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
