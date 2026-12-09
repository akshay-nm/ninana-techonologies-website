/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // the /vivid route reads these at request time (they are not imported, so list them for the server bundle)
  outputFileTracingIncludes: { '/api/vivid': ['./public/vivid/index.html', './public/vivid/*/meta.json'] },
  experimental: {
    scrollRestoration: true,
  },
  async rewrites() {
    return {
      // before static files: public/vivid/index.html would otherwise answer /vivid with the plain head
      beforeFiles: [
        // Vivid (built in ~/exp/bulma/web): /vivid?id=<project>, data under public/vivid/<project>/; served by
        // src/pages/api/vivid.js: the app's index.html with the head of the project in ?id=
        { source: '/vivid', destination: '/api/vivid' },
      ],
      afterFiles: [
        // a static page in public/, reachable without its file name
        { source: '/estimating-review', destination: '/estimating-review/index.html' },
      ],
    }
  },
}

module.exports = nextConfig
