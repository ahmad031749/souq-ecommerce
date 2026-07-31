import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth";
import { orderRepository } from "../repositories/OrderRepository";
import { invalidateProductCache } from "../utils/cache";

export const orderController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const auth = (req as AuthRequest).auth!;
      const order = await orderRepository.createWithItems(
        auth.userId, req.body.currency ?? "USD", req.body.items
      );
      await invalidateProductCache();
      res.status(201).json({ success: true, data: order });
    } catch (e) { next(e); }
  },
  async myOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const auth = (req as AuthRequest).auth!;
      res.json({ success: true, data: await orderRepository.findByUser(auth.userId) });
    } catch (e) { next(e); }
  }
};