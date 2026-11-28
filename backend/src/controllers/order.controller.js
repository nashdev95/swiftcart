import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Review } from "../models/review.model.js";

export async function createOrder(req, res) {
  try {
    const user = req.user;
    const { items, shippingAddress, paymentResult, totalPrice } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No order items provided" });
    }

    // 1. Validate Stock first
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res
          .status(404)
          .json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for: ${product.name}` });
      }
    }

    // 2. Create Order - Using 'userId' to match the schema
    const order = await Order.create({
      userId: user._id,
      items, // Changed from orderItems to match typical schema naming
      shippingAddress,
      paymentResult,
      totalPrice,
      isPaid: true,
      paidAt: new Date(),
    });

    // 3. Decrement Stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json({ message: "Order created successfully", order });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(400).json({ error: error.message });
  }
}

export async function getUserOrders(req, res) {
  try {
    // Ensure we use _id from the authenticated user
    const userId = req.user._id;

    // Use .find({ userId }) and populate the product inside the items array
    const orders = await Order.find({ userId })
      .populate("items.product")
      .sort({ createdAt: -1 });

    const orderWithReviewStatus = await Promise.all(
      orders.map(async (order) => {
        // Check if any product in this order has been reviewed by the user
        // Usually, you check the first item or allow reviewing per product
        const firstProductId = order.items[0]?.product?._id;

        let hasReviewed = false;
        if (firstProductId) {
          const review = await Review.findOne({
            user: userId,
            product: firstProductId,
          });
          hasReviewed = !!review;
        }

        return { ...order.toObject(), hasReviewed };
      }),
    );

    res.json({ orders: orderWithReviewStatus });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(400).json({ error: error.message });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(400).json({ error: error.message });
  }
}
