// Next.js configuration for API routes compatibility
// This is used by Vercel for serverless function compilation

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable Next.js features we don't need (we're using Vite for frontend)
  reactStrictMode: false,
  swcMinify: true,
  
  // API routes are handled by Vercel serverless functions
  // This config is mainly for type resolution
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // Transpile packages if needed
  transpilePackages: [],
};

module.exports = nextConfig;

