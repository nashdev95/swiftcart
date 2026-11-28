import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Review } from "../models/review.model.js";

{
  /* export async function createReview1(req, res) {
  try {
    const { productId, rating, orderId } = req.body;
    const userId = req.user._id;
    if (!rating || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }
    const order = await Order.findById(orderId);
    if (!order || order.clerkId.toString() !== userId.clerkId.toString()) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.status !== "delivered") {
      return res.status(400).json({ message: "Order not delivered yet" });
    }
    const productInOrder = order.orderItems.find(
      (item) => item.product.toString() === productId
    );
    if (!productInOrder) {
      return res.status(400).json({ message: "Product not part of the order" });
    }
    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });
    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this product" });
    }

    const review = await Review.create({
      userId: user._id,
      productId,
      rating,
      orderId,
    });

    // Update product's average rating and reviews
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const reviews = await Review.find({ product: productId });

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const newRating = reviews.length > 0 ? totalRating / reviews.length : 0;
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        rating: newRating,

        numReviews: reviews.length,
      },
      { new: true, runValidators: true }
    );

    if (updatedProduct) {
      await Review.findByIdAndDelete(review._id);
    }

    res.status(201).json({ message: "Review created successfully", review });
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ message: "Server error" });
  }
}*/
}

export async function createReview(req, res) {
  try {
    const { productId, rating, orderId } = req.body;
    const user = req.user; // Get the full user object from req

    if (!rating || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    const order = await Order.findById(orderId);

    // Check if order exists and belongs to the user
    if (!order || order.clerkId !== user.clerkId) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "delivered") {
      return res.status(400).json({ message: "Order not delivered yet" });
    }

    // Verify product was in that order
    const productInOrder = order.orderItems.find(
      (item) => item.product.toString() === productId
    );
    if (!productInOrder) {
      return res.status(400).json({ message: "Product not part of the order" });
    }

    // Check for duplicate reviews
    const existingReview = await Review.findOne({
      user: user._id,
      product: productId,
    });
    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this product" });
    }

    // 1. Create the Review
    const review = await Review.create({
      user: user._id, // Make sure your Review model uses 'user' or 'userId'
      product: productId,
      rating,
      orderId,
    });

    // 2. Fetch all reviews to calculate new average
    const reviews = await Review.find({ product: productId });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const newRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    // 3. Update the Product with new stats
    await Product.findByIdAndUpdate(
      productId,
      {
        rating: newRating,
        numReviews: reviews.length,
      },
      { new: true }
    );

    // 4. Send response (NO delete here!)
    res.status(201).json({ message: "Review created successfully", review });
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function getProductReviews(req, res) {
  try {
  } catch (error) {}
}

export async function deleteReview(req, res) {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    if (review.user.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const productId = review.productId;
    await review.findByIdAndDelete(reviewId);
    // Update product's average rating and reviews
    const product = await Product.findById(productId);
    if (product) {
      const reviews = await Review.find({ product: product._id });
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      product.numReviews = reviews.length - 1;
      product.averageRating = totalRating / product.numReviews;
      await product.save();
    }
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ message: "Server error" });
  }
}
