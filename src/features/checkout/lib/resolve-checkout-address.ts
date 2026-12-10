import type { CheckoutFormValues } from "@/features/checkout/schemas";
import { checkoutSchema } from "@/features/checkout/schemas";
import { getUserAddress } from "@/features/account/repositories/addresses";
import { z } from "zod";

const savedIdSchema = z.uuid();

export type ResolvedCheckoutAddress = CheckoutFormValues;

export async function resolveCheckoutAddress(
  userId: string | null,
  formData: FormData,
): Promise<
  | { success: true; data: ResolvedCheckoutAddress }
  | { success: false; error: string }
> {
  const savedRaw = formData.get("savedAddressId")?.toString().trim() ?? "";

  if (userId && savedRaw && savedRaw !== "new") {
    const parsedId = savedIdSchema.safeParse(savedRaw);
    if (!parsedId.success) {
      return { success: false, error: "Invalid saved address" };
    }
    const saved = await getUserAddress(userId, parsedId.data);
    if (!saved) {
      return { success: false, error: "Saved address not found" };
    }
    const emailRaw = formData.get("email")?.toString().trim() ?? "";
    const emailCheck = z.email().safeParse(emailRaw);
    if (!emailCheck.success) {
      return { success: false, error: "Enter a valid email" };
    }
    return {
      success: true,
      data: {
        email: emailCheck.data,
        phone: saved.phone,
        firstName: saved.firstName,
        lastName: saved.lastName,
        addressLine1: saved.addressLine1,
        addressLine2: saved.addressLine2,
        city: saved.city,
        state: saved.state,
        postalCode: saved.postalCode,
        country: saved.country,
      },
    };
  }

  const parsed = checkoutSchema.safeParse({
    email: formData.get("email"),
    phone: formData.get("phone"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
    country: formData.get("country"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid checkout",
    };
  }

  return { success: true, data: parsed.data };
}