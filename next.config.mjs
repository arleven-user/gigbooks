/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lets a production build run alongside `next dev` without the two overwriting each other.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
