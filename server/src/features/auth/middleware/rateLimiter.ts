import rateLimit from "express-rate-limit";

export const loginRateLimiter = rateLimit({
  windowMs: 3 * 60 * 1000,
  max: 500,
  message: { message: "Too many login attempts. Try again in 3 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});



// 3 * 60 * 1000 = 3 minutes or 180,000 milliseconds
// 4 * 60 * 1000 = 4 minutes or 240,000 milliseconds

// max: 100 = maximum of 100 requests per windowMs
