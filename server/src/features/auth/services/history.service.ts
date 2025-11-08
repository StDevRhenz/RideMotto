import { getHistorytoDb } from "../repository/user.repository"
import { findUserById } from "../repository/user.repository";
import { IHistoryRequest } from "../auth.interface";

export const getUserHistoryServices = async (request: IHistoryRequest) => {
  try {
    const { user_id } = request;

    const user = await findUserById(user_id);

    if (!user) {
      throw new Error("User not found");
    }

    const history = await getHistorytoDb(user_id);

    return history;
  } catch (error) {
    console.error("Error fetching user history:", error);
    throw new Error("Failed to fetch user history");
  }
};
