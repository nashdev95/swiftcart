import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  addToCart,
  clearCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from "../controllers/cart.controller.js";

const router = Router();

router.use(protectRoute);

router.post("/", addToCart);

router.get("/", getCart);

router.delete("/:productId", removeFromCart);

router.put("/:productId", updateCartItem);

router.delete("/", clearCart);

export default router;
