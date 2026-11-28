import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  createReview,
  deleteReview,
  getProductReviews,
} from "../controllers/review.controller.js";

const router = Router();
router.use(protectRoute);

router.post("/", createReview);
router.delete("/:reviewId", deleteReview);
router.get("/product/:productId", getProductReviews);

export default router;
