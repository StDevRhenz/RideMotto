// services/getProduct.services.ts
// import { } from "../auth.interface";
import { IUser } from "../auth.interface";
import { getAllUserAccounts } from "../repository/user.repository";

export const getAllUsersService = async (): Promise<IUser[]> => {
  try {
    const accounts = await getAllUserAccounts();
    return accounts || [];
  } catch (error) {
    console.error("Error fetching Accounts:", error);
    return [];
  }
};
