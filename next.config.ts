import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Serve uploaded files from the uploads directory via the static API route
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: '/api/static/:path*',
      },
    ]
  },
}

export default nextConfig
