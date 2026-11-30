import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    cpus: 1,
    workerThreads: false,
    proxyClientMaxBodySize: "20mb",
  },
  async rewrites() {
    const fastapiBase = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
    return [
      {
        source: "/api/v1/:path*",
        destination: `${fastapiBase}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
