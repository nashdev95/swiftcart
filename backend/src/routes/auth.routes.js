import { Router } from "express";

import { validate } from "../middleware/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import {
  checkUserVerification,
  forgotPassword,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resetPassword,
  verifyEmail,
} from "../controllers/auth.controller.js";
import { authLimiter } from "../middleware/authLimit.middleware.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = Router();
// Public routes
router.post("/register", authLimiter, validate(registerSchema), registerUser);
router.post("/login", authLimiter, validate(loginSchema), loginUser);
// MUST be .post if your frontend is calling .post
router.post("/refresh", refreshAccessToken);
router.get("/verify/:token", verifyEmail);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/isVerified", checkUserVerification);
router.get("/me", protectRoute, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user, // req.user is set by your protectRoute middleware
  });
});
// Protected routes
router.post("/logout", logoutUser);

export default router;
