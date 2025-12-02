// import { Request, Response } from "express";
// import { getActiveTrackingSessions } from "../services/getActiveTracking.service";

// export const getActiveTracking = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const sessions = await getActiveTrackingSessions();
    
//     res.status(200).json({
//       success: true,
//       message: "Active tracking sessions retrieved successfully",
//       data: sessions,
//     });
//   } catch (error: any) {
//     console.error("Error fetching active tracking:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch active tracking sessions",
//       error: error.message,
//     });
//   }
// };
