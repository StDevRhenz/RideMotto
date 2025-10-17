import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

if (!JWT_SECRET || !REFRESH_TOKEN_SECRET) {
  console.error("JWT_SECRET or REFRESH_TOKEN_SECRET is not defined");
  throw new Error("Internal server error");
}

export function generateToken(payload: object): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }
  return jwt.sign(payload, JWT_SECRET, { 
    algorithm: "HS256", 
    expiresIn: "15m", //15 minutes
    issuer: "RideMottoBackend", //important for security
});
}

export function generateRefreshToken(payload: object): string {
  if (!REFRESH_TOKEN_SECRET) {
    throw new Error("REFRESH_TOKEN_SECRET is not defined");
  }
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d", // 7 days
    issuer: "RideMottoBackend", // important for security
  });
}
