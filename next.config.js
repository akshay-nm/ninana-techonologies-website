/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    scrollRestoration: true,
  },
  async rewrites() {
    // a static page in public/, reachable without its file name
    return [
      { source: '/estimating-review', destination: '/estimating-review/index.html' },
      // Vivid site viewer (built in ~/exp/bulma/web): /vivid?id=<project>, data under public/vivid/<project>/
      { source: '/vivid', destination: '/vivid/index.html' },
    ]
  },
}

module.exports = nextConfig
