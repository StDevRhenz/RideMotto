import { Socket } from "socket.io";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const ISSUER_SECRET = process.env.ISSUER_SECRET;

// Socket authentication middleware (optional - can be enabled later)
export function socketAuthMiddleware(socket: Socket, next: Function) {
  // For now, allow all connections (no auth required)
  // TODO: Enable authentication when ready
  /*
  const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];

  if (!token) {
    return next(new Error("Authentication required"));
  }

  if (!JWT_SECRET || !ISSUER_SECRET) {
    return next(new Error("Server misconfiguration"));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: ISSUER_SECRET,
    }) as jwt.JwtPayload;

    // Attach user to socket
    socket.data.user = decoded;
    next();
  } catch (error) {
    return next(new Error("Invalid or expired token"));
  }
  */

  // Allow connection for now
  next();
}

