import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";

const addressesSchema = new mongoose.Schema({
  label: { type: String, required: true },
  fullName: { type: String, required: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String },
  phoneNumber: { type: String, required: true },
  zipCode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    // Merged naming: using firstName/lastName for better data granularity
    clerkId: { type: String, unique: true, sparse: true },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, "Please provide a valid email address"],
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    password: {
      type: String,
      // Only required if there is no clerkId (meaning it's a custom Web signup)
      required: function () {
        return !this.clerkId;
      },
      select: false,
      validate: {
        validator: function (value) {
          // If it's a Clerk user and no password was provided, skip validation
          if (this.clerkId && !value) return true;

          return validator.isStrongPassword(value, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
          });
        },
        message: "Password is too weak",
      },
    },
    imageURL: {
      type: String,
      default: "",
    },
    // --- E-COMMERCE SPECIFIC ---
    addresses: [addressesSchema],
    wishlist: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Product",
      default: [],
    },
    // --- AUTH SYSTEM SPECIFIC ---
    refreshToken: { type: String, select: false },
    isVerified: { type: Boolean, default: false },
    verificationToken: String,
    verificationTokenExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
    // Add virtual for 'name' to support existing e-comm frontend code
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual for 'name' so your old e-comm UI code like {user.name} doesn't break
userSchema.virtual("name").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ported Auth Middleware
userSchema.pre("save", async function (next) {
  // If password wasn't modified OR doesn't exist (Clerk users), skip hashing
  if (!this.isModified("password") || !this.password) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Ported Auth Method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);
