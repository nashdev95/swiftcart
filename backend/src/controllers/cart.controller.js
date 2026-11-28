import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

export async function getCart(req, res) {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.product",
    );
    if (!cart) {
      const user = req.user;
      cart = await Cart.create({
        userId: user._id,
        items: [],
      });
    }

    res.status(201).json({ cart });
  } catch (error) {
    console.error("Error in addToCart:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
}
export async function addToCart(req, res) {
  try {
    const user = req.user;
    if (!user) {
      console.log(
        "❌ ERROR: No user found on request. Check your Auth Middleware.",
      );
      return res.status(401).json({ message: "User not authenticated" });
    }

    const { productId, quantity } = req.body;
    const finalQuantity = Number(quantity) || 1;

    let cart = await Cart.findOne({ userId: user._id });

    if (!cart) {
      console.log("🆕 No cart found, creating new one...");
      cart = new Cart({
        userId: user._id,
        items: [{ product: productId, quantity: finalQuantity }],
      });
    } else {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId,
      );

      if (existingItem) {
        existingItem.quantity += finalQuantity;
      } else {
        cart.items.push({ product: productId, quantity: finalQuantity });
      }
    }

    // Save the cart
    await cart.save();

    // CRITICAL: Check if this line causes the crash
    // If your 'Product' model isn't registered, this will throw a 500 error
    try {
      await cart.populate("items.product");
    } catch (popError) {
      console.log(
        "⚠️ Population failed, but cart was saved:",
        popError.message,
      );
      // We still return the cart even if populate fails so the app doesn't crash
    }

    res.status(200).json({ message: "Added to cart", cart });
  } catch (error) {
    console.error("🔥 Final Catch Error:", error);
    res.status(500).json({ message: error.message });
  }
}
// cart.controller.js
export async function removeFromCart(req, res) {
  try {
    const { productId } = req.params; // 👈 Change 'id' to 'productId'
    const user = req.user;

    const cart = await Cart.findOne({ userId: user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const initialLength = cart.items.length;

    // Filter using the productId from params
    cart.items = cart.items.filter((item) => {
      const itemPid = item.product._id
        ? item.product._id.toString()
        : item.product.toString();
      return itemPid !== productId;
    });

    if (cart.items.length === initialLength) {
      return res.status(400).json({ message: "Item not found in cart" });
    }

    await cart.save();
    await cart.populate("items.product");

    res.status(200).json({ message: "Removed successfully", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
export async function updateCartItem(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const user = req.user;
    if (quantity <= 0) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ userId: user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.stock < quantity) {
      return res
        .status(400)
        .json({ message: "Insufficient stock for the requested product" });
    }
    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    res
      .status(200)
      .json({ message: "Item quantity updated successfully", cart });
  } catch (error) {
    console.error("Error updating cart:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
}
export async function clearCart(req, res) {
  try {
    const user = req.user;
    const cart = await Cart.findOne({ userId: user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    cart.items = [];
    await cart.save();
    res.status(200).json({ message: "Cart cleared successfully", cart });
  } catch (error) {
    console.error("Error clearing cart:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
}
