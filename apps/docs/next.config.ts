import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/introduction", destination: "/#introduction", permanent: true },
      { source: "/components", destination: "/#components", permanent: true },
      ...["components", "hooks", "guides", "resources"].map((section) => ({
        source: `/${section}/:slug`,
        destination: "/#:slug",
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
