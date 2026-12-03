import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Reiter komplett vorladen (Link prefetch) und 5 Minuten im Browser halten: Wechsel ohne Wartezeit.
  partialPrefetching: false,
  experimental: { staleTimes: { dynamic: 300, static: 300 } },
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
