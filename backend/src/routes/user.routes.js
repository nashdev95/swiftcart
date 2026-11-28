import { Router } from "express";
import {
  addAddress,
  addToWishlist,
  clearWishlist,
  deleteAddress,
  getAddresses,
  getWishlist,
  removeFromWishlist,
  updateAddress,
} from "../controllers/user.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { get } from "http";
import { getUserOrders } from "../controllers/order.controller.js";

const router = Router();

router.use(protectRoute);
// Address routes
router.post("/addresses", addAddress);
router.get("/addresses", getAddresses);
router.put("/addresses/:id", updateAddress);
router.delete("/addresses/:id", deleteAddress);

//wishlist routes

router.post("/wishlist", addToWishlist);
router.get("/wishlist", getWishlist);
router.delete("/wishlist/:id", removeFromWishlist);
router.delete("/wishlist", clearWishlist);
//order routes
router.get("/orders", getUserOrders);
export default router;
