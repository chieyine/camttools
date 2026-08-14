import type { MetadataRoute } from "next";
import { indexablePaths, reviewedIsoDate } from "../lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(`${reviewedIsoDate}T00:00:00Z`);
  return indexablePaths.map((path) => ({ url: `https://camttools.com${path}`, lastModified: updated, changeFrequency: path.startsWith("/guides/") ? "monthly" as const : "weekly" as const }));
}
