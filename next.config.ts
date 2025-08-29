import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  // Enforce HTTPS for 1 year, include subdomains, and allow preload
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  // Mitigate MIME sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Prevent clickjacking
  { key: "X-Frame-Options", value: "DENY" },
  // Restrict referrer information
  { key: "Referrer-Policy", value: "no-referrer" },
  // Minimal permissions policy (tweak as needed)
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Strong content security policy (adjust if you add external resources)
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
