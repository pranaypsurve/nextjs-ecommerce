import type { Metadata } from "next";

import {
  absoluteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_SHORT,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/seo/site";

const OG_IMAGE_PATH = "/opengraph-image";
const OG_IMAGE_ALT = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const DEFAULT_OG_IMAGE = {
  url: OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
  type: "image/png",
} as const;

export function buildRootMetadata(): Metadata {
  const title = `${SITE_NAME} — ${SITE_TAGLINE}`;
  const imageUrl = absoluteUrl(OG_IMAGE_PATH);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s · ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "shopping",
    keywords: [
      "Prasiddhi Collections",
      "sarees online",
      "Banarasi saree",
      "kurta sets",
      "women ethnic wear",
      "Indian fashion",
      "festive wear",
      "dupatta",
      "kurti",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: SITE_DESCRIPTION,
      images: [imageUrl],
    },
    icons: {
      icon: [{ url: "/icon", type: "image/png", sizes: "32x32" }],
      apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
    },
    other: {
      // WhatsApp / some crawlers read og:image:secure_url when sharing HTTPS links
      "og:image:secure_url": imageUrl,
      "og:image:width": "1200",
      "og:image:height": "630",
    },
  };
}

export function storePageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  images?: NonNullable<NonNullable<Metadata["openGraph"]>["images"]>;
}): Metadata {
  const canonical = opts.path.startsWith("/") ? opts.path : `/${opts.path}`;
  const title = opts.title;
  const images = opts.images ?? [DEFAULT_OG_IMAGE];
  const imageUrl = absoluteUrl(OG_IMAGE_PATH);

  return {
    title,
    description: opts.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: `${title} · ${SITE_NAME_SHORT}`,
      description: opts.description,
      url: absoluteUrl(canonical),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: opts.description,
      images: [imageUrl],
    },
  };
}