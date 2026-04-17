/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: true,
  },
  /**
   * Proxy auth to Nest so the browser and OAuth redirects stay on :3000 while the API listens on :7043.
   * Never set destination to the same host:port as Next — that caused ECONNRESET.
   */
  async rewrites() {
    const base = 'http://localhost:7043';
    return [
      { source: '/api/auth/:path*', destination: `${base}/api/auth/:path*` },
    ];
  },
};

export default nextConfig;
