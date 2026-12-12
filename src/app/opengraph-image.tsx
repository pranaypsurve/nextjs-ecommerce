import { ImageResponse } from "next/og";

import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo/site";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(145deg, #1f1410 0%, #4a2818 42%, #7a3f28 78%, #c9a227 120%)",
          color: "#faf8f5",
          padding: 72,
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            textAlign: "center",
            lineHeight: 1.1,
          }}
        >
          {SITE_NAME}
        </div>
        <div
          style={{
            fontSize: 30,
            marginTop: 20,
            opacity: 0.92,
            textAlign: "center",
            maxWidth: 900,
          }}
        >
          {SITE_TAGLINE}
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 22,
            opacity: 0.8,
            textAlign: "center",
            maxWidth: 820,
            lineHeight: 1.45,
          }}
        >
          Banarasi sarees · kurta sets · dupattas · free delivery over ₹999
        </div>
      </div>
    ),
    { width: size.width, height: size.height },
  );
}