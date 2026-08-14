import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Content-Security-Policy", value: "default-src 'self'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data:; font-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" }
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ["@camttools/tool-registry"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/camt-053-to-csv", destination: "/camt053-to-csv", permanent: true },
      { source: "/camt.053-to-csv", destination: "/camt053-to-csv", permanent: true },
      { source: "/camt-xml-viewer", destination: "/viewer", permanent: true },
      { source: "/camt-052-viewer", destination: "/viewer", permanent: true },
      { source: "/camt-053-viewer", destination: "/viewer", permanent: true },
      { source: "/camt-054-viewer", destination: "/viewer", permanent: true },
      { source: "/camt053-validator", destination: "/camt-validator", permanent: true }
    ];
  }
};

export default nextConfig;
