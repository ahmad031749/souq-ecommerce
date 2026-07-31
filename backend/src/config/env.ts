import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/ecommerce",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "dev_access",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh",
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || ""
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  facebookAppId: process.env.FACEBOOK_APP_ID || "",
  facebookAppSecret: process.env.FACEBOOK_APP_SECRET || "",
  appleClientId: process.env.APPLE_CLIENT_ID || "",
  openaiApiKey: process.env.OPENAI_API_KEY || ""
};
