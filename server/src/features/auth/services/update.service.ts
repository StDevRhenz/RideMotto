import { updateUser, updateUserRepository, upsertMechanicSpecialty } from "../repository/user.repository";
import { IUpdateUserRequest, IUpdateUserResponse } from "../auth.interface";
import { hashPassword } from "../utils/bcrypt.util";
import { findUserById, findUserByEmail } from "../repository/user.repository";
import { validationUpdateInput } from "../utils/validation.util";

export const updateUserService = async (user_id: number, data: IUpdateUserRequest): Promise<IUpdateUserResponse> => {

  if (!user_id) {
    return { message: "User ID is required." };
  }


  if (!data.firstname && !data.lastname && !data.email && !data.phone && !data.address && !data.image_url && !data.password && !data.role && !data.specialty) {
    return { message: "No data provided for update." };
  }

  const existingUser = await findUserById(user_id);
  
  if (!existingUser) {
    return { message: "User not found." };
  }

  if (data.email && data.email !== existingUser.email) {
    const emailUsed = await findUserByEmail(data.email);
    if (emailUsed) {
      return { message: "Email is already in use" };
    }
  }

  const validation = validationUpdateInput({ 
    firstname: data.firstname, 
    lastname: data.lastname,
    email: data.email, 
    password: data.password, 
    phone: data.phone 
  });

  if (!validation.valid) {
    return { message: validation.message };
  }

  if (data.password) {
    const hashedPassword = await hashPassword(data.password);
    data.password = hashedPassword;
  }

  const updatedUser = await updateUser(user_id, data);

  // If specialty provided and user is (or becomes) mechanic, upsert specialty
  const finalRole = data.role || existingUser.role;
  if (data.specialty && finalRole === 'mechanic') {
    await upsertMechanicSpecialty(user_id, data.specialty);
  }

  return {
    message: "User updated successfully!",
    user: { ...updatedUser, specialty: data.specialty || updatedUser.specialty },
  };


};

export const adminUpdateUserService = async (data: any) => {
  try {
    await updateUserRepository(data);
    return { message: "User updated successfully" };
  } catch (error: any) {
    return { message: "Error updating user", error: error.message };
  }
};