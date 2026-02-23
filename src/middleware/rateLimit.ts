import rateLimit from "express-rate-limit";
import { config } from "../config";

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.general,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});

export const authLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.auth,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts, please try again later" },
  keyGenerator: (req) => {
    // Rate limit by IP + attempted email to prevent credential stuffing
    const email = (req.body as Record<string, unknown>)?.email ?? "unknown";
    return `${req.ip}:${email}`;
  },
});
