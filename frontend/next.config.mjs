/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://api-service:5000/api/:path*',
      },
      {
        source: '/probe/:path*',
        destination: 'http://probe-service:3000/:path*',
      },
    ]
  },
}

export default nextConfig
