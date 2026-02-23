import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "../config";
import { authLimiter } from "../middleware/rateLimit";
import { logger } from "../utils/logger";

const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const RefreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const authRouter = Router();

authRouter.post(
  "/login",
  authLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password: _password } = LoginSchema.parse(req.body);

      // In production, this would verify against a user store with bcrypt
      // const user = await userService.findByEmail(email);
      // const valid = await bcrypt.compare(password, user.passwordHash);

      const tokenPayload = { userId: "usr_demo", email, role: "user" };

      const accessToken = jwt.sign(tokenPayload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
      });

      const refreshToken = jwt.sign(
        { ...tokenPayload, type: "refresh" },
        config.jwt.secret,
        { expiresIn: config.jwt.refreshExpiresIn }
      );

      logger.info("User logged in", { email });

      res.json({ accessToken, refreshToken, expiresIn: 3600 });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }
      logger.error("Login error", { error: err });
      res.status(500).json({ error: "Authentication failed" });
    }
  }
);

authRouter.post(
  "/refresh-token",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = RefreshSchema.parse(req.body);

      const decoded = jwt.verify(refreshToken, config.jwt.secret) as Record<
        string,
        unknown
      >;

      if (decoded.type !== "refresh") {
        res.status(401).json({ error: "Invalid refresh token" });
        return;
      }

      const tokenPayload = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };

      const accessToken = jwt.sign(
        tokenPayload as Record<string, string>,
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      res.json({ accessToken, expiresIn: 3600 });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }
      res.status(401).json({ error: "Invalid or expired refresh token" });
    }
  }
);
