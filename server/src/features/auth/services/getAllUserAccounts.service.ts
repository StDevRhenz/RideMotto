// services/getProduct.services.ts
// import { } from "../auth.interface";
import { IUser } from "../auth.interface";
import { getAllUserAccounts, getUserCountByRole } from "../repository/user.repository";

export const getAllUsersService = async (): Promise<IUser[]> => {
  try {
    const accounts = await getAllUserAccounts();
    return accounts || [];
  } catch (error) {
    console.error("Error fetching Accounts:", error);
    return [];
  }
};

export const hasAdminAccountService = async (): Promise<boolean> => {
  try {
    const adminCount = await getUserCountByRole("admin");
    return adminCount > 0;
  } catch (error) {
    console.error("Error checking admin accounts:", error);
    return false;
  }
};
