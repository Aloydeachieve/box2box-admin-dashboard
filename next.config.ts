import type { NextConfig } from "next";

// Where the real Box2Box backend lives. Override with BOX2BOX_API_ORIGIN (in .env.local or Vercel), no trailing slash.
// The default is the live API, so a Vercel deploy works with no extra setting.
const API_ORIGIN = (process.env.BOX2BOX_API_ORIGIN || "https://api.box2box.africa").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Proxy: the browser calls /b2b-api/... on our own Next.js server, and Next forwards it to the backend.
  // This avoids CORS errors (the backend does not send CORS headers for the dashboard yet).
  // Example: /b2b-api/v1/admin/auth/login  ->  https://staging-api.box2box.africa/v1/admin/auth/login
  async rewrites() {
    return [
      {
        source: "/b2b-api/:path*",
        destination: `${API_ORIGIN}/:path*`,
      },
    ];
  },
};

export default nextConfig;
