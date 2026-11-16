import path from "node:path";
import type { NextConfig } from "next";

if (process.env.VERCEL_ENV === "production") {
  throw new Error("Public production deployment is disabled during this phase.");
}

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
