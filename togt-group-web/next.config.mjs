/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        // HTML entry points are never served stale, so an admin save is
        // visible on the next request (ISR revalidation still applies to data).
        source: "/((?!_next/|api/).*)",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    // Admin-entered image URLs may live on the travel site, the R2 CDN, or a
    // pasted host. Keep the optimizer open for https sources; layout uses
    // fixed aspect ratios so a missing image can never break the grid.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
