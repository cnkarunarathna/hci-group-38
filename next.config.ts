import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        // Proxy S3 model requests through Next.js to avoid CORS issues in the browser.
        // Browser requests /s3-models/... → Next.js forwards to S3.
        source: "/s3-models/:path*",
        destination:
          "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/:path*",
      },
    ];
  },
};

export default nextConfig;
