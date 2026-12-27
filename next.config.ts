import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old "Buy again" page: bookmarks and open tabs land on the purchased products of the home page
  redirects: async () => [{ source: "/reorder", destination: "/#PURCHASED", permanent: false }],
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
