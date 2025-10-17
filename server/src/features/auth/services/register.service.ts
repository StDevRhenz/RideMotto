import { createUser } from "../repository/user.repository";
import { hashPassword } from "../utils/bcrypt.util";
import { IRegisterRequest } from "../auth.interface";

export const register = async (userData: IRegisterRequest) => {
  
  const hashedPassword = await hashPassword(userData.password);

  const userToInsert = { ...userData, password: hashedPassword };

  const user = await createUser(userToInsert);

  return {
    message: "User registered successfully",
    user: {
      id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
    },
  };
};
