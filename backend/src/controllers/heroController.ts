import { Request, Response, NextFunction } from "express";
import { heroRepository } from "../repositories/HeroRepository";
import { uploadToCloudinary, deleteFromCloudinary } from "../services/uploadService";
import { cacheGet, cacheSet, invalidateKey } from "../utils/cache";

const CACHE_KEY = "products:hero";
type UploadedFiles = { [field: string]: Express.Multer.File[] } | undefined;

export const heroController = {
  /** Public: frontend reads hero config live, so admin changes show instantly. */
  async get(_req: Request, res: Response, next: NextFunction) {
    try {
      const cached = await cacheGet(CACHE_KEY);
      if (cached) return res.json({ success: true, data: cached });
      const data = await heroRepository.getCurrent();
      await cacheSet(CACHE_KEY, data, 60); // short TTL so updates reflect quickly
      res.json({ success: true, data });
    } catch (e) { next(e); }
  },

  /** Admin: update title, subtitle, CTA, image, 3D model, enabled flag. */
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as UploadedFiles;
      const current = await heroRepository.getCurrent();
      const patch: Record<string, unknown> = {};
      const b = req.body;
      if (b.title !== undefined) patch.title = b.title;
      if (b.subtitle !== undefined) patch.subtitle = b.subtitle;
      if (b.ctaText !== undefined) patch.cta_text = b.ctaText;
      if (b.ctaLink !== undefined) patch.cta_link = b.ctaLink;
      if (b.enabled !== undefined) patch.enabled = b.enabled === "true" || b.enabled === true;

      if (files?.image?.[0]) {
        if (current?.image_public_id) await deleteFromCloudinary(current.image_public_id);
        const up = await uploadToCloudinary(files.image[0].buffer, "hero");
        patch.image_url = up.url; patch.image_public_id = up.publicId;
      }
      if (files?.model?.[0]) {
        if (current?.model_public_id) await deleteFromCloudinary(current.model_public_id);
        const up = await uploadToCloudinary(files.model[0].buffer, "hero", "raw"); // .glb 3D model
        patch.model_url = up.url; patch.model_public_id = up.publicId;
      }

      const data = await heroRepository.upsert(patch);
      await invalidateKey(CACHE_KEY); // instant reflection on frontend
      res.json({ success: true, data });
    } catch (e) { next(e); }
  }
};
