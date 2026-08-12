import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['res.cloudinary.com', 'ui-avatars.com'],
  },
  serverExternalPackages: ['pdfkit'],
};

export default nextConfig;
