import { ENV } from "../config/env.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";

import sendEmail from "../utils/sendEmail.js";
import crypto from "crypto";
import ErrorHandler from "../utils/ErrorHandler.js";

export const registerUser = asyncHandler(async (req, res, next) => {
  const { email, firstName, lastName, password } = req.body;

  // 1. Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return next(new ErrorHandler("User already exists", 400));
  }

  // 2. Generate Verification Token
  const verificationToken = crypto.randomBytes(20).toString("hex");

  // 3. Create the User
  const user = await User.create({
    ...req.body,
    verificationToken,
    verificationTokenExpire: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  });

  // --- 4. GENERATE TOKENS (Ported from Login) ---
  const accessToken = jwt.sign({ id: user._id }, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign({ id: user._id }, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  // --- 5. SET COOKIES (Ported from Login) ---
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 15 * 60 * 1000,
  });

  // Save the refresh token to the database
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // --- 6. SEND THE VERIFICATION EMAIL ---
  const verifyUrl = `http://localhost:3000/api/auth/verify/${verificationToken}`;
  const message = `Please verify your account by clicking: ${verifyUrl}`;
  const html = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
      <h1 style="color: #333;">Verify Your Email</h1>
      <p>Thanks for joining SwiftCart! Click the button below to activate your account:</p>
      <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Verify Account</a>
      <p style="margin-top: 20px; font-size: 12px; color: #666;">If the button doesn't work, copy this link: ${verifyUrl}</p>
    </div>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: "Activate Your Account",
      message,
      html,
    });
  } catch (error) {
    console.log("Email error:", error);
    // We don't return an error here because the user is already created and logged in
  }

  // 7. Final Response
  res.status(201).json({
    success: true,
    message: "User created. Please check your email for verification.",
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
    },
  });
});

export const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // 1. Find user & include BOTH hidden fields: password AND refreshToken
  const user = await User.findOne({ email }).select("+password +refreshToken");

  if (!user) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  // 2. Compare password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  // 3. Generate Tokens
  const accessToken = jwt.sign({ id: user._id }, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign({ id: user._id }, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  // 2. Set Access Token Cookie (Add this!)
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  // 5. Update and Save
  user.refreshToken = refreshToken;
  // This line is likely where it was hanging/failing before
  await user.save({ validateBeforeSave: false });

  // 6. Send Response
  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
    },
  });
});
export const refreshAccessToken = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

  // 1. Check if the cookie even exists
  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "No session found",
    });
  }

  try {
    // 2. Verify the token signature and expiration
    const decoded = jwt.verify(refreshToken, ENV.REFRESH_TOKEN_SECRET);

    // 3. Find the user AND explicitly select the hidden refreshToken field
    // This is the fix for your "Token mismatch detected" error
    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    // 4. Validate the "Kill-switch" (Database Match)
    if (!user.refreshToken || user.refreshToken !== refreshToken) {
      console.log("Token mismatch detected: DB token does not match cookie");
      return res.status(401).json({
        success: false,
        message: "Session expired or logged in elsewhere",
      });
    }

    // 5. Generate a fresh Access Token
    const newAccessToken = jwt.sign({ id: user._id }, ENV.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    });

    // 6. Final Response
    // We send back 'success: true' and the full 'user' object
    // This allows your EmailVerification.jsx poll to see the updated isVerified status
    res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
      accessToken: newAccessToken,
      refreshToken,
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isVerified: user.isVerified, // Polling stops when this becomes true
      },
    });
  } catch (error) {
    // Catches expired or tampered tokens
    console.error("JWT Refresh Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
});
export const logoutUser = async (req, res) => {
  try {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      expires: new Date(0), // Forces immediate deletion
    };

    // Clear all possible auth cookies
    res.cookie("accessToken", "", cookieOptions);
    res.cookie("refreshToken", "", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyEmail = asyncHandler(async (req, res, next) => {
  const { token } = req.params; // This matches :token in the route

  const user = await User.findOne({
    verificationToken: token,
    verificationTokenExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new ErrorHandler("Invalid or expired token", 400);
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Email verified successfully!",
  });
});

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    throw new ErrorHandler("There is no user with that email", 404);
  }

  // 1. Generate a random reset token
  const resetToken = crypto.randomBytes(20).toString("hex");

  // 2. Hash and set to resetPasswordToken field
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // 3. Set expiration (e.g., 15 minutes)
  user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  // 4. Create reset URL
  const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

  const message = `Please authorize your password reset by clicking: ${resetUrl}`;

  const html = `
  <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 600px;">
    <h1 style="color: #1eb854;">Password Authorization</h1>
    <p style="color: #333; font-size: 16px;">You requested to reset your password for <strong>SwiftCart Admin</strong>. Click the button below to authorize this request and set a new password:</p>
    
    <div style="margin: 30px 0;">
      <a href="${resetUrl}" style="display: inline-block; padding: 14px 28px; background: #1eb854; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; letter-spacing: 0.5px;">
        Authorize Reset
      </a>
    </div>

    <p style="margin-top: 20px; font-size: 12px; color: #666;">
      <strong>Note:</strong> This link is valid for 15 minutes. If the button above doesn't work, copy and paste this link into your browser:
    </p>
    <p style="font-size: 11px; color: #1eb854; word-break: break-all;">${resetUrl}</p>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
    <p style="font-size: 11px; color: #999;">If you did not request this, you can safely ignore this email.</p>
  </div>
`;
  try {
    await sendEmail({
      email: user.email,
      subject: "Password Recovery",
      message,
      html,
    });

    res.status(200).json({ success: true, message: "Email sent!" });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ErrorHandler("Email could not be sent", 500);
  }
};

export const resetPassword = async (req, res) => {
  const { password } = req.body;
  // 1. Hash the token from the URL to match the one in our DB
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new ErrorHandler("Reset token is invalid or has expired", 400);
  }

  // 2. Set the new password
  user.password = password; // Your pre-save hook will hash this!
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  await sendEmail({
    email: user.email,
    subject: "Password Updated",
    message: "Password updated successfully!",
  });

  res
    .status(200)
    .json({ success: true, message: "Password updated! You can now login." });
};

export const checkUserVerification = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new ErrorHandler("Email is required", 400));
  }

  const user = await User.findOne({ email });

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  if (!user.isVerified) {
    return res.status(200).json({
      success: true,
      isVerified: false,
      message: "Waiting for email verification...",
    });
  }
  res.status(200).json({
    success: true,
    isVerified: true,
    message: "Email verified successfully!",
  });
});
