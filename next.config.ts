import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enables a smaller Docker image (copies .next/standalone)
  output: "standalone",
};

export default nextConfig;
