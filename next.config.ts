import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [{ source: "/ourhive", destination: "/", permanent: false }];
  },
  // the browser keeps the work's pictures and recordings for a day, and for a month after that shows the one it has while it
  // checks for a newer one; without this it asks again every time one is shown
  async headers() {
    return [
      {
        source: "/work/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;
