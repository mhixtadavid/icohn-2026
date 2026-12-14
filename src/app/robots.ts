import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Private by default. Set ALLOW_INDEXING=true to let search engines list the site. */
export default function robots(): MetadataRoute.Robots {
  const allow = process.env.ALLOW_INDEXING === "true";
  return {
    rules: allow
      ? [{ userAgent: "*", allow: "/", disallow: ["/api/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: allow ? `${siteUrl()}/sitemap.xml` : undefined,
  };
}
