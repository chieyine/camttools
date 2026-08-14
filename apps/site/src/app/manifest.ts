import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAMT Tools",
    short_name: "CAMT Tools",
    description: "Private, version-aware tools and references for ISO 20022 CAMT account-reporting files.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5ed",
    theme_color: "#087e6c",
    categories: ["finance", "business", "utilities"],
    lang: "en"
  };
}
