import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Cloudinary resizes product photos itself (src/lib/image-loader.ts)
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
