/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Add this option to help with hydration issues
  compiler: {
    styledComponents: true,
  },
  // This helps with hydration mismatches by not immediately throwing errors
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://*.mynotes-ai.com"
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          }
        ]
      }
    ]
  }
};

export default nextConfig;
