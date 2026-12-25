/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep development output separate so `next build` cannot replace files
  // currently being served by a running dev server.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
