import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const ISSUER_SECRET = process.env.ISSUER_SECRET;

if (!JWT_SECRET || !REFRESH_TOKEN_SECRET || !ISSUER_SECRET) {
  console.error("JWT_SECRET, REFRESH_TOKEN_SECRET or ISSUER_SECRET is not defined");
  throw new Error("Internal server error");
}

export function generateToken(payload: object): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }
  return jwt.sign(payload, JWT_SECRET, { 
    algorithm: "HS256", 
    expiresIn: "15m", //15 minutes
    // expiresIn: "10s", //1 second for testing
    issuer: ISSUER_SECRET, //important for security
  });
}

export function generateRefreshToken(payload: object): string {
  if (!REFRESH_TOKEN_SECRET) {
    throw new Error("REFRESH_TOKEN_SECRET is not defined");
  }
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    algorithm: "HS256",
    expiresIn: "31d", // 31 days
    issuer: ISSUER_SECRET, // important for security
  });
}
