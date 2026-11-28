import { z } from "zod";

// Password Regex: 1 Uppercase, 1 Lowercase, 1 Number, 1 Symbol, Min 8 chars

export const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required").trim(),
  lastName: z.string().min(1, "Last name is required").trim(),
  email: z
    .string()
    .email("Please provide a valid email address")
    .trim()
    .toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    // This regex matches your Mongoose 'isStrongPassword' logic
    .regex(/[A-Z]/, "Upper case required")
    .regex(/[a-z]/, "Lower case required")
    .regex(/[0-9]/, "Number required")
    .regex(/[@$!%*?&]/, "Special character required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format").trim(),
  password: z.string().min(1, "Password is required"),
});
