import type { NextConfig } from "next";

// Hanya init binder Cloudflare saat `next dev`. Di build/produksi (Vercel)
// tidak perlu, dan kalau ikut jalan malah memicu lock SQLite workerd.
if (process.env.NODE_ENV === "development") {
  void import("@opennextjs/cloudflare").then(({ initOpenNextCloudflareForDev }) => {
    initOpenNextCloudflareForDev();
  });
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
