import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getAllCustomers,
  getAllOrders,
  getAllProducts,
  getDashboardStats,
  updateOrderStatus,
  updateProduct,
} from "../controllers/admin.controller.js";
import { adminOnly, protectRoute } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.use(protectRoute, adminOnly);
// product routes
router.post("/products", upload.array("images", 3), createProduct);
router.get("/products", getAllProducts);
router.put("/products/:id", upload.array("images", 3), updateProduct);
router.delete("/products/:id", deleteProduct);

//order routes
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);

//customer management routes
router.get("/customers", getAllCustomers);

//dashboard stats route
router.get("/dashboard/stats", getDashboardStats);
export default router;
