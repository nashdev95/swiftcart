import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";

export async function addAddress(req, res) {
  try {
    const {
      streetAddress,
      city,
      state,
      zipCode,
      isDefault,
      label,
      phoneNumber,
      fullName,
    } = req.body;

    if (
      !streetAddress ||
      !city ||
      !state ||
      !zipCode ||
      !label ||
      !phoneNumber ||
      !fullName
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = req.user;

    const isFirstAddress = user.addresses.length === 0;

    const finalDefaultStatus = isFirstAddress ? true : isDefault === true;

    if (finalDefaultStatus) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({
      streetAddress,
      city,
      state,
      zipCode,
      isDefault: finalDefaultStatus,
      label,
      phoneNumber,
      fullName,
    });

    user.markModified("addresses");

    await user.save();

    res.status(201).json({
      message: "Address added successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    // If you see a "Duplicate Key" error in your console,
    // it means an index was created on a sub-field (like label) by mistake.
    console.error("Error adding address:", error);
    res.status(500).json({ message: "Server error", details: error.message });
  }
}

export async function getAddresses(req, res) {
  try {
    const user = req.user;
    res.status(200).json({ addresses: user.addresses });
  } catch (error) {
    console.error("Error fetching addresses:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function updateAddress(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;
    const {
      streetAddress,
      city,
      state,
      zipCode,
      isDefault,
      label,
      phoneNumber,
      fullName,
    } = req.body;

    const address = user.addresses.id(id);
    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }

    if (isDefault) {
      // Set all other addresses to non-default
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    address.streetAddress = streetAddress || address.streetAddress;
    address.city = city || address.city;
    address.state = state || address.state;
    address.zipCode = zipCode || address.zipCode;
    address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;
    address.label = label || address.label;
    address.phoneNumber = phoneNumber || address.phoneNumber;
    address.fullName = fullName || address.fullName;

    await user.save();

    res.status(200).json({
      message: "Address updated successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Error updating address:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function deleteAddress(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;
    const address = user.addresses.id(id);
    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }
    user.addresses.pull(address);
    await user.save();
    res.status(200).json({ message: "Address deleted successfully" });
  } catch (error) {
    console.error("Error deleting address:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function addToWishlist(req, res) {
  try {
    const user = req.user;
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (user.wishlist.includes(productId)) {
      return res.status(400).json({ message: "Product already in wishlist" });
    }
    user.wishlist.push(product);
    await user.save();
    res.status(201).json({
      message: "Product added to wishlist successfully",
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function getWishlist(req, res) {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");

    res.status(200).json({ wishlist: user.wishlist });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.status(500).json({ message: "Server error" });
  }
}
export async function removeFromWishlist(req, res) {
  try {
    const user = req.user;
    // Change 'productId' to 'id' to match your router's ":id"
    const { id } = req.params;

    if (!user.wishlist.includes(id)) {
      return res.status(404).json({ message: "Product not in wishlist" });
    }

    user.wishlist.pull(id);
    await user.save();

    // Return the updated wishlist so the frontend can sync
    res.status(200).json({
      message: "Product removed from wishlist",
      wishlist: user.wishlist, // Good practice to return the new state
    });
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    res.status(500).json({ message: "Server error" });
  }
}

// backend controller
export async function clearWishlist(req, res) {
  try {
    const user = req.user;
    user.wishlist = [];
    await user.save();
    res.status(200).json({ wishlist: [] }); // <--- Must return this for the hook to work
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
