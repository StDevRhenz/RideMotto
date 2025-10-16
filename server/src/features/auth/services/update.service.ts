import { updateUser } from "../repository/user.repository";

interface UpdateData {
  name?: string;
  phone?: string;
  address?: string;
  image_url?: string;
  email?: string;
}

export const updateUserService = async (userId: number, data: UpdateData) => {
  const updatedUser = await updateUser(userId, data);
  return updatedUser;
};
