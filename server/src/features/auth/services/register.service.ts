import { createUser } from "../repository/user.repository";
import bcrypt from "bcryptjs";

export const register = async (userData: any) => {
  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const userToInsert = { ...userData, password: hashedPassword };

  const user = await createUser(userToInsert);

  return {
    message: "User registered successfully",
    user: {
      id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
