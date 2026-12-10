import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/account",
          "/checkout",
          "/cart",
          "/login",
          "/register",
          "/forbidden",
          "/api/",
          // Low-value faceted/internal-search URLs (canonicalised + noindex too).
          "/*?*q=",
          "/*?*sort=",
          "/*?*min=",
          "/*?*max=",
          "/*?*stock=",
          "/*?*sale=",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
