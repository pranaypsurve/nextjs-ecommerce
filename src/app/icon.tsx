import { ImageResponse } from "next/og";

import { brandIconMarkup } from "@/lib/seo/brand-icon";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(brandIconMarkup(32), {
    width: size.width,
    height: size.height,
  });
}