import { Request, Response, NextFunction } from "express";
import { categoryRepository } from "../repositories/CategoryRepository";
import { uploadToCloudinary, deleteFromCloudinary } from "../services/uploadService";
import { invalidateProductCache, cacheGet, cacheSet, invalidateKey } from "../utils/cache";
import { ApiError } from "../utils/ApiError";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const CACHE_KEY = "products:categories";

export const categoryController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const cached = await cacheGet(CACHE_KEY);
      if (cached) return res.json({ success: true, data: cached });
      const data = await categoryRepository.findAll();
      await cacheSet(CACHE_KEY, data);
      res.json({ success: true, data });
    } catch (e) { next(e); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      let image_url: string | null = null, image_public_id: string | null = null;
      if (req.file) ({ url: image_url, publicId: image_public_id } = await uploadToCloudinary(req.file.buffer, "categories"));
      const data = await categoryRepository.create({ name: req.body.name, slug: slugify(req.body.name), image_url, image_public_id });
      await invalidateKey(CACHE_KEY); await invalidateProductCache();
      res.status(201).json({ success: true, data });
    } catch (e) { next(e); }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const existing = await categoryRepository.findById(Number(req.params.id));
      if (!existing) throw new ApiError(404, "Category not found");
      const patch: Record<string, unknown> = {};
      if (req.body.name) { patch.name = req.body.name; patch.slug = slugify(req.body.name); }
      if (req.file) {
        if (existing.image_public_id) await deleteFromCloudinary(existing.image_public_id);
        const up = await uploadToCloudinary(req.file.buffer, "categories");
        patch.image_url = up.url; patch.image_public_id = up.publicId;
      }
      const data = await categoryRepository.update(existing.id, patch);
      await invalidateKey(CACHE_KEY); await invalidateProductCache();
      res.json({ success: true, data });
    } catch (e) { next(e); }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const existing = await categoryRepository.findById(Number(req.params.id));
      if (!existing) throw new ApiError(404, "Category not found");
      if (existing.image_public_id) await deleteFromCloudinary(existing.image_public_id);
      await categoryRepository.deleteById(existing.id);
      await invalidateKey(CACHE_KEY); await invalidateProductCache();
      res.json({ success: true, message: "Category deleted" });
    } catch (e) { next(e); }
  }
};
