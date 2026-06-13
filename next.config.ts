import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Uploaded media lives under /public/uploads and is served as static files.
  // Keep server actions enabled (default in Next 15) for admin mutations.
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
