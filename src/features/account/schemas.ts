import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) => !value || /^\+?[0-9]{10,15}$/.test(value.replace(/\s/g, "")),
    "Enter a valid mobile number",
  );

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  phone: phoneSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });