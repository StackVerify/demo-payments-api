function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV !== "test") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const config = {
  port: parseInt(process.env.PORT ?? "3001", 10),
  nodeEnv: process.env.NODE_ENV ?? "development",
  logLevel: process.env.LOG_LEVEL ?? "info",

  database: {
    url: requireEnv("DATABASE_URL"),
  },

  stripe: {
    secretKey: requireEnv("STRIPE_SECRET_KEY"),
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  },

  jwt: {
    secret: requireEnv("JWT_SECRET"),
    expiresIn: "1h",
    refreshExpiresIn: "7d",
  },

  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(","),

  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    general: 100,
    auth: 5,
  },
} as const;
