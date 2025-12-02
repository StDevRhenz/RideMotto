import { SocketUser, UserRegisterData } from "../socket.interface";
import { saveSocketSession, removeSocketSession } from "../repository/socketSession.repository";
import { logSocketEvent } from "../repository/socketEvent.repository";

// In-memory storage (will be replaced with database later)
const activeUsers = new Map<string, SocketUser>();

export const connectionService = {
  async registerUser(socketId: string, data: UserRegisterData): Promise<SocketUser> {
    const user: SocketUser = {
      userId: data.userId.toString(),
      role: data.role,
      socketId: socketId,
      connectedAt: new Date(),
    };

    // Store in memory
    activeUsers.set(socketId, user);

    // Save to database (when table is created)
    await saveSocketSession(user);

    // Log event
    await logSocketEvent(socketId, Number(data.userId), "user_register", data);

    console.log(`📋 ${data.role.toUpperCase()} registered: ${data.userId}`);
    return user;
  },

  async unregisterUser(socketId: string): Promise<void> {
    const user = activeUsers.get(socketId);
    
    if (user) {
      // Remove from memory
      activeUsers.delete(socketId);

      // Remove from database
      await removeSocketSession(socketId);

      // Log event
      await logSocketEvent(socketId, Number(user.userId), "user_disconnect", {});

      console.log(`❌ ${user.role.toUpperCase()} disconnected: ${user.userId}`);
    }
  },

  getUserBySocketId(socketId: string): SocketUser | undefined {
    return activeUsers.get(socketId);
  },

  getActiveUsers(): Map<string, SocketUser> {
    return activeUsers;
  },
};

