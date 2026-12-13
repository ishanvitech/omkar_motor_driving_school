/** @type {import('next').NextConfig} */
const nextConfig = {
  // Load the MySQL driver from node_modules at runtime instead of bundling it
  serverExternalPackages: ['mysql2'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
