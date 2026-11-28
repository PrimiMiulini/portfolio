import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Waktu build = waktu deploy, ditampilkan di baris status footer.
  env: { NEXT_PUBLIC_BUILD_TIME: new Date().toISOString() },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
