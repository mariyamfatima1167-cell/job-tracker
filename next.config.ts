import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PUBLIC_AMPLIFY_BACKEND_URL:
      process.env.AMPLIFY_BACKEND_URL ?? "http://localhost:3001",
    NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY:
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "",
  },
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
