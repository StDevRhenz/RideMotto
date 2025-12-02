import { GetRescueHistoryRequest, GetRescueHistoryResponse } from "../tracking.interface";
import { getRescueHistoryByCustomerId } from "../repository/rescueHistory.repository";

export async function getRescueHistoryService({ customer_id }: GetRescueHistoryRequest): Promise<GetRescueHistoryResponse> {
  try {
    if (!customer_id) {
      return { message: "Customer ID is required", data: [] };
    }

    const history = await getRescueHistoryByCustomerId(customer_id);

    if (!history || history.length === 0) {
      return { message: "No rescue transactions found", data: [] };
    }

    return { message: "Rescue transactions retrieved", data: history };
  } catch (error: any) {
    return { message: "Error retrieving rescue transactions", data: [], error: error.message };
  }
}
