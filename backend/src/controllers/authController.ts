import { Request, Response, NextFunction } from "express";
import { authService } from "../services/authService";

const setRefreshCookie = (res: Response, token: string) =>
  res.cookie ? res.cookie("refreshToken", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 3600 * 1000 }) : res;

const handle = (fn: (req: Request) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await fn(req) as { refreshToken?: string };
      if (result?.refreshToken) setRefreshCookie(res, result.refreshToken);
      res.json({ success: true, data: result });
    } catch (e) { next(e); }
  };

export const authController = {
  register: handle((req) => authService.register(req.body.name, req.body.email, req.body.password)),
  login: handle((req) => authService.login(req.body.email, req.body.password)),
  refresh: handle((req) => authService.refresh(req.body.refreshToken ?? req.cookies?.refreshToken)),
  logout: handle(async (req) => { await authService.logout(req.body.refreshToken ?? ""); return { message: "Logged out" }; }),
  google: handle((req) => authService.googleLogin(req.body.idToken)),
  facebook: handle((req) => authService.facebookLogin(req.body.accessToken)),
  apple: handle((req) => authService.appleLogin(req.body.identityToken))
};
