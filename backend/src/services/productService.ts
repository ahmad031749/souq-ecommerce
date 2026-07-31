import { productRepository, ProductQuery, Product } from "../repositories/ProductRepository";
import { cacheGet, cacheSet, invalidateProductCache } from "../utils/cache";
import { uploadToCloudinary, deleteFromCloudinary } from "./uploadService";
import { ApiError } from "../utils/ApiError";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);

export const productService = {
  /** Product list / search results are cached in Redis, keyed by the full query. */
  async list(q: ProductQuery) {
    const key = `products:list:${JSON.stringify(q)}`;
    const cached = await cacheGet(key);
    if (cached) return { ...cached, cached: true };
    const result = await productRepository.findPaginated(q);
    await cacheSet(key, result);
    return result;
  },

  /** Product detail cache. */
  async getById(id: number) {
    const key = `products:detail:${id}`;
    const cached = await cacheGet(key);
    if (cached) return cached;
    const product = await productRepository.findById(id);
    if (!product) throw new ApiError(404, "Product not found");
    await cacheSet(key, product);
    return product;
  },

  async create(data: { name: string; description?: string; price: number; stock: number; categoryId?: number; isFeatured?: boolean }, file?: Express.Multer.File) {
    let image_url: string | null = null, image_public_id: string | null = null;
    if (file) ({ url: image_url, publicId: image_public_id } = await uploadToCloudinary(file.buffer, "products"));
    const product = await productRepository.create({
      name: data.name, slug: slugify(data.name), description: data.description ?? null,
      price: String(data.price), stock: data.stock, category_id: data.categoryId ?? null,
      image_url, image_public_id, is_featured: data.isFeatured ?? false
    });
    await invalidateProductCache(); // refresh cache after CRUD
    return product;
  },

  async update(id: number, data: Partial<{ name: string; description: string; price: number; stock: number; categoryId: number; isFeatured: boolean }>, file?: Express.Multer.File) {
    const existing = await productRepository.findById(id);
    if (!existing) throw new ApiError(404, "Product not found");
    const patch: Partial<Product> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.description !== undefined) patch.description = data.description;
    if (data.price !== undefined) patch.price = String(data.price);
    if (data.stock !== undefined) patch.stock = data.stock;
    if (data.categoryId !== undefined) patch.category_id = data.categoryId;
    if (data.isFeatured !== undefined) patch.is_featured = data.isFeatured;
    if (file) {
      if (existing.image_public_id) await deleteFromCloudinary(existing.image_public_id);
      const up = await uploadToCloudinary(file.buffer, "products");
      patch.image_url = up.url; patch.image_public_id = up.publicId;
    }
    const updated = await productRepository.update(id, patch);
    await invalidateProductCache();
    return updated;
  },

  async remove(id: number) {
    const existing = await productRepository.findById(id);
    if (!existing) throw new ApiError(404, "Product not found");
    if (existing.image_public_id) await deleteFromCloudinary(existing.image_public_id);
    await productRepository.deleteById(id);
    await invalidateProductCache();
  }
};
