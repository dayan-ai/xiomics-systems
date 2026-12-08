import type { MetadataRoute } from "next";

import { SITE_URL, services } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticRoutes = [
    { path: "/", priority: 1, changeFrequency: "monthly" as const },
    { path: "/services/", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/about/", priority: 0.7, changeFrequency: "yearly" as const },
    {
      path: "/how-we-work/",
      priority: 0.7,
      changeFrequency: "yearly" as const,
    },
    { path: "/work/", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/contact/", priority: 0.8, changeFrequency: "yearly" as const },
    // /privacy/ and /terms/ are unreviewed drafts with noindex; add them back once approved.
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...services.map((service) => ({
      url: `${SITE_URL}${service.href}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
