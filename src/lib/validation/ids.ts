import { z } from "zod";

export const uuidSchema = z.string().uuid();

const uuidParamSchema = uuidSchema;

const guestCartTokenSchema = z.string().regex(/^[a-f0-9]{48}$/i);

const reasonIdParamSchema = z.coerce.number().int().positive();

export function isValidUuid(value: string): boolean {
  return uuidParamSchema.safeParse(value).success;
}

export function isValidGuestCartToken(value: string): boolean {
  return guestCartTokenSchema.safeParse(value).success;
}

export function parseUuidParam(value: string): string {
  return uuidParamSchema.parse(value);
}

export function parseReasonIdParam(value: string): number {
  return reasonIdParamSchema.parse(value);
}

export function safeParseUuidParam(
  value: string,
): { success: true; data: string } | { success: false } {
  const parsed = uuidParamSchema.safeParse(value);
  if (!parsed.success) {
    return { success: false };
  }
  return { success: true, data: parsed.data };
}

export function safeParseReasonIdParam(
  value: string,
): { success: true; data: number } | { success: false } {
  const parsed = reasonIdParamSchema.safeParse(value);
  if (!parsed.success) {
    return { success: false };
  }
  return { success: true, data: parsed.data };
}