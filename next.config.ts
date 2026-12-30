import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/city-policies/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
    }];
  },
  allowedDevOrigins: ["127.0.0.1"],
  typescript: {
    ignoreBuildErrors: false
  }
};

export default nextConfig;
