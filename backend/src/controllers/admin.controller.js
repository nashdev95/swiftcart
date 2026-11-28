import cloudinary from "../config/cloudinary.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
export async function createProduct(req, res) {
  try {
    const { name, description, price, stock, category } = req.body;

    // 1. Validation
    if (!name || !description || !price || !stock || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Fix the file check logic
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one image is required" });
    }

    if (req.files.length > 3) {
      return res
        .status(400)
        .json({ message: "A maximum of 3 images are allowed" });
    }

    // 3. Added 'return' and 'await' for Cloudinary
    const uploadPromises = req.files.map((file) => {
      return cloudinary.uploader.upload(file.path, { folder: "products" });
    });

    const uploadResults = await Promise.all(uploadPromises);

    // 4. Extract URLs
    const imageUrls = uploadResults.map((result) => result.secure_url);

    const product = await Product.create({
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      category,
      images: imageUrls,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: error.message || "Server error" });
  }
}

export async function getAllProducts(req, res) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (name) product.name = name;
    if (description) product.description = description;
    if (price !== undefined) product.price = parseFloat(price);
    if (stock !== undefined) product.stock = parseInt(stock);
    if (category) product.category = category;

    if (req.files && req.files.length > 0) {
      if (req.files.length > 3) {
        return res
          .status(400)
          .json({ message: "A maximum of 3 images are allowed" });
      }

      const uploadPromises = req.files.map((file) => {
        return cloudinary.uploader.upload(file.path, { folder: "products" });
      });

      const uploadResults = await Promise.all(uploadPromises);

      const imageUrls = uploadResults.map((result) => result.secure_url);

      product.images = imageUrls;
    }

    await product.save();
    res.status(200).json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: error.message || "Server error" });
  }
}

export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    // 1. Find the product first to get the image URLs
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2. Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      const deletePromises = product.images.map((url) => {
        // Extract public_id: "products/image_name" from the URL
        const publicId = url.split("/").slice(-2).join("/").split(".")[0];
        return cloudinary.uploader.destroy(publicId);
      });
      await Promise.all(deletePromises);
    }

    // 3. Now delete from Database
    await Product.findByIdAndDelete(id);

    res
      .status(200)
      .json({ message: "Product and images deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function getAllOrders(req, res) {
  try {
    const orders = await Order.find()

      .populate("userId", "name email")

      .populate({
        path: "items.product",
        select: "name price images",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
}
export async function updateOrderStatus(req, res) {
  try {
    const id = req.params.id || req.params.orderId;
    const { status } = req.body;

    if (!id) {
      return res
        .status(400)
        .json({ message: "Order ID is missing from request" });
    }

    // 3. Find the order
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found in database" });
    }

    order.status = status;

    const now = new Date();
    if (order.status === "Shipped" && !order.shippedAt) order.shippedAt = now;
    if (order.status === "Delivered" && !order.deliveredAt)
      order.deliveredAt = now;
    if (order.status === "Cancelled" && !order.cancelledAt)
      order.cancelledAt = now;

    await order.save();

    res
      .status(200)
      .json({ message: "Order status updated successfully", order });
  } catch (error) {
    // This will print the EXACT reason for the 500 error in your terminal
    console.error("DETAILED ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

export async function getAllCustomers(req, res) {
  try {
    const customers = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ customers });
  } catch (error) {
    console.error("Error fetching customers:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function getDashboardStats(req, res) {
  try {
    const totalOrders = await Order.countDocuments();
    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
        },
      },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments();

    res.status(200).json({
      totalOrders,
      totalRevenue,
      totalProducts,
      totalCustomers,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Server error" });
  }
}
