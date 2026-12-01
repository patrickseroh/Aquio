import type { NextConfig } from "next";

// Alamat FastAPI. Dibaca saat build (rewrites diserialisasi ke output build).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  // Mode dev: izinkan akses dari HP di LAN, mis. DEV_ORIGINS=192.168.1.10
  allowedDevOrigins: (process.env.DEV_ORIGINS ?? "").split(",").filter(Boolean),
  async rewrites() {
    // Browser cukup memanggil /api/* ke Next.js; Next.js meneruskannya ke FastAPI.
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
