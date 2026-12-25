/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@koavo/coach", "@koavo/shared"],
  async rewrites() {
    // Normal API calls go through our own domain, so the browser keeps the
    // cookie. The voice socket goes straight to Render with a short lived ticket.
    const api = process.env.API_ORIGIN ?? "http://localhost:8080";
    return [{ source: "/api/:path*", destination: `${api}/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The camera and the screen are ours to ask for; nobody embedded is.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self)" },
        ],
      },
    ];
  },
};
export default nextConfig;
