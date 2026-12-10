/** Set by middleware on the same request when the CSRF cookie is first issued. */
export const CSRF_REQUEST_HEADER = "x-ecom-csrf";

export const csrfCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function generateCsrfTokenBytes(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}