import { Request, Response, NextFunction } from "express";
import { productService } from "../services/productService";

export const productController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await productService.list({
        page: Math.max(1, Number(req.query.page) || 1),
        limit: Math.min(50, Number(req.query.limit) || 12),
        search: (req.query.search as string) || undefined,
        categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
        featured: req.query.featured !== undefined ? req.query.featured === "true" : undefined,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined
      });
      res.json({ success: true, data });
    } catch (e) { next(e); }
  },

  async detail(req: Request, res: Response, next: NextFunction) {
    try { res.json({ success: true, data: await productService.getById(Number(req.params.id)) }); }
    catch (e) { next(e); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const b = req.body;
      const data = await productService.create(
        { name: b.name, description: b.description, price: Number(b.price), stock: Number(b.stock), categoryId: b.categoryId ? Number(b.categoryId) : undefined, isFeatured: b.isFeatured === "true" || b.isFeatured === true },
        req.file
      );
      res.status(201).json({ success: true, data });
    } catch (e) { next(e); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const b = req.body;
      const data = await productService.update(Number(req.params.id), {
        ...(b.name !== undefined && { name: b.name }),
        ...(b.description !== undefined && { description: b.description }),
        ...(b.price !== undefined && { price: Number(b.price) }),
        ...(b.stock !== undefined && { stock: Number(b.stock) }),
        ...(b.categoryId !== undefined && { categoryId: Number(b.categoryId) }),
        ...(b.isFeatured !== undefined && { isFeatured: b.isFeatured === "true" || b.isFeatured === true })
      }, req.file);
      res.json({ success: true, data });
    } catch (e) { next(e); }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try { await productService.remove(Number(req.params.id)); res.json({ success: true, message: "Product deleted" }); }
    catch (e) { next(e); }
  }
};
