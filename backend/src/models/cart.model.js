import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  { timestamps: true },
);

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // unique: true, // Optional: Keep this if a user should only ever have ONE cart document
    },
    // clerkId: { ... }  <-- REMOVE THIS FIELD
    items: [cartItemSchema],
  },
  { timestamps: true },
);

export const Cart = mongoose.model("Cart", cartSchema);
