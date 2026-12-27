/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  outputFileTracingIncludes: { "/**": ["./src/app/_og/*.ttf", "./src/app/_og/*.png"] },
  async redirects() {
    // Pre-multi-sport URLs were baseball-only.
    return [
      { source: "/conferences/:slug", destination: "/baseball/conference/:slug", permanent: true },
      { source: "/levels/:slug", destination: "/baseball/level/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/(dashboard|admin|login)(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Share-card images are for social previews, not search results.
      { source: "/:path*/opengraph-image(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/opengraph-image(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/:path*/twitter-image(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/twitter-image(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ] },
    ];
  },
};
export default nextConfig;
