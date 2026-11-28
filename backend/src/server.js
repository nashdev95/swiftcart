import express from "express";
import path from "path";
import { ENV } from "./config/env.js";
import "dotenv/config.js";
import { connectDB } from "./config/db.js";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import adminRoutes from "./routes/admin.route.js";
import userRoutes from "./routes/user.routes.js";
import orderRoutes from "./routes/order.routes.js";
import reviewRoutes from "./routes/review.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import paymentRoutes from "./routes/payments.route.js";
import authRoutes from "./routes/auth.routes.js";
import { handleWebhook } from "./controllers/payment.controller.js";

const __dirname = path.resolve();
const app = express();

app.use(
  cors({
    origin: ENV.CLIENT_URL,
    credentials: true,
  }),
);

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook,
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/payments", paymentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

// HEALTH
app.get("/api/health", async (req, res) => {
  try {
    const dbStatus =
      mongoose.connection.readyState === 1 ? "connected" : "disconnected";
    res
      .status(dbStatus === "connected" ? 200 : 503)
      .json({ status: "healthy", db: dbStatus });
  } catch (err) {
    res.status(500).send("Error");
  }
});

if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../admin/dist")));
  app.get("/*path", (req, res) => {
    res.sendFile(path.join(__dirname, "../admin", "dist", "index.html"));
  });
}

// STARTUP ---d
const startServer = async () => {
  try {
    await connectDB();
    const PORT = process.env.PORT || ENV.PORT || 3000;
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();
