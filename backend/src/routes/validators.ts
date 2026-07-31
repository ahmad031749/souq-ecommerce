import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters")
  })
});

export const loginSchema = z.object({
  body: z.object({ email: z.string().email(), password: z.string().min(1) })
});

export const productSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200),
    description: z.string().optional(),
    price: z.coerce.number().nonnegative(),
    stock: z.coerce.number().int().nonnegative(),
    categoryId: z.coerce.number().int().optional(),
    isFeatured: z.union([z.boolean(), z.string()]).optional()
  })
});

export const orderSchema = z.object({
  body: z.object({
    currency: z.enum(["USD", "PKR", "EUR"]).default("USD"),
    items: z.array(z.object({
      productId: z.number().int().positive(),
      quantity: z.number().int().positive()
    })).min(1)
  })
});

export const aiSchema = z.object({
  body: z.object({ question: z.string().min(1).max(1000) })
});
