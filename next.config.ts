import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the dev server to be opened through an ngrok tunnel (otherwise dev JS is blocked and the page can't hydrate).
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev", "*.ngrok.app", "*.ngrok.io", "*.ngrok.dev"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
