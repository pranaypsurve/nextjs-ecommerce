import { z } from "zod";

export const checkoutSchema = z.object({
  email: z.email({ error: "Enter a valid email" }),
  phone: z.string().min(10, "Enter a valid phone number"),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  addressLine1: z.string().min(5, "Street address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State / region is required"),
  postalCode: z.string().min(4, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;