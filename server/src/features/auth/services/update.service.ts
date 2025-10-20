import { updateUser } from "../repository/user.repository";
import { IUpdateUserRequest } from "../auth.interface";
import { hashPassword } from "../utils/bcrypt.util";

export const updateUserService = async (userId: number, data: IUpdateUserRequest) => {

  console.log("User password registered successfully:", data.password);
  if (data.password) {
    data.password = await hashPassword(data.password);
  }

  const updatedUser = await updateUser(userId, data);
  return updatedUser;
};
