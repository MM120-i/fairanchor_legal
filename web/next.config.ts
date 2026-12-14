import path from "node:path";
import type { NextConfig } from "next";

import rawConfig from "../config/site.json";
import { validatePublication } from "./src/lib/publication";

// Public builds are deliberate. Preview builds stay unindexed on every host.
const errors = validatePublication(rawConfig, process.env.SITE_RELEASE);

if (errors.length > 0) {
  throw new Error(errors.join("\n"));
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // HTTP headers belong to the static host; Next headers() cannot be exported.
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
