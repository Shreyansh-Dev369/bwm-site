import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    workerThreads: false,
  },
};

export default nextConfig;
