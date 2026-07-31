import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, TokenPayload } from "../utils/jwt";
import { ApiError } from "../utils/ApiError";

export type AuthRequest = Request & { auth?: TokenPayload };

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(new ApiError(401, "Authentication required"));
  try {
    (req as AuthRequest).auth = verifyAccessToken(header.slice(7));
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};

export const requireRole = (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const auth = (req as AuthRequest).auth;
    if (!auth || !roles.includes(auth.role)) {
      return next(new ApiError(403, "Insufficient permissions"));
    }
    next();
  };