import { Request, Response, NextFunction } from "express";
import { aiService } from "../services/aiService";

export const aiController = {
  async ask(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await aiService.ask(req.body.question) }); }
    catch (e) { next(e); }
  }
};
