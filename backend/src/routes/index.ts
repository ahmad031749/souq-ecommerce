import { Router } from "express";
import { authController } from "../controllers/authController";
import { productController } from "../controllers/productController";
import { categoryController } from "../controllers/categoryController";
import { heroController } from "../controllers/heroController";
import { orderController } from "../controllers/orderController";
import { aiController } from "../controllers/aiController";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { upload } from "../middleware/upload";
import { authLimiter } from "../middleware/rateLimiter";
import { registerSchema, loginSchema, productSchema, orderSchema, aiSchema } from "./validators";

const router = Router();

// ---- Auth ----
router.post("/auth/register", authLimiter, validate(registerSchema), authController.register);
router.post("/auth/login", authLimiter, validate(loginSchema), authController.login);
router.post("/auth/refresh", authController.refresh);
router.post("/auth/logout", authController.logout);
router.post("/auth/google", authLimiter, authController.google);
router.post("/auth/facebook", authLimiter, authController.facebook);
router.post("/auth/apple", authLimiter, authController.apple);

// ---- Products (public read, admin write) ----
router.get("/products", productController.list);
router.get("/products/:id", productController.detail);
router.post("/products", requireAuth, requireRole("admin", "vendor"), upload.single("image"), validate(productSchema), productController.create);
router.put("/products/:id", requireAuth, requireRole("admin", "vendor"), upload.single("image"), productController.update);
router.delete("/products/:id", requireAuth, requireRole("admin"), productController.remove);

// ---- Categories ----
router.get("/categories", categoryController.list);
router.post("/categories", requireAuth, requireRole("admin"), upload.single("image"), categoryController.create);
router.put("/categories/:id", requireAuth, requireRole("admin"), upload.single("image"), categoryController.update);
router.delete("/categories/:id", requireAuth, requireRole("admin"), categoryController.remove);

// ---- Hero section ----
router.get("/hero", heroController.get);
router.put("/hero", requireAuth, requireRole("admin"),
  upload.fields([{ name: "image", maxCount: 1 }, { name: "model", maxCount: 1 }]), heroController.update);

// ---- Orders ----
router.post("/orders", requireAuth, validate(orderSchema), orderController.create);
router.get("/orders/me", requireAuth, orderController.myOrders);

// ---- AI assistant ----
router.post("/ai/ask", validate(aiSchema), aiController.ask);

export default router;
