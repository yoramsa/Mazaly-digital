const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data:",
      "connect-src 'self' https://api.resend.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    qualities: [75, 90],
    minimumCacheTTL: 31536000,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/plus", destination: "/#contact", permanent: true },
      { source: "/fr/plus", destination: "/fr#contact", permanent: true },
      { source: "/en", destination: "/en/pricing", permanent: false },
      // anciennes adresses de la prévisualisation de la refonte
      { source: "/preview-refonte", destination: "/fr", permanent: false },
      { source: "/preview-refonte/he", destination: "/", permanent: false },
      { source: "/preview-refonte/legal/:slug", destination: "/fr/legal/:slug", permanent: false },
      { source: "/preview-refonte/he/legal/:slug", destination: "/legal/:slug", permanent: false },
    ];
  },
};

module.exports = nextConfig;
