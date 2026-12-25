import type { MetadataRoute } from "next";
import { GUIDES, PRODUCT_PAGES } from "@/lib/public-pages";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/products",
    ...PRODUCT_PAGES.map(({ slug }) => `/products/${slug}`),
    "/about",
    "/lab",
    "/contact",
    "/guides",
    ...GUIDES.map(({ path }) => path),
    "/privacy",
    "/terms",
  ].map(path => ({
    url: new URL(path, SITE_URL).href,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
