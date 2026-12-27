import type { NextConfig } from "next";
import { readEnvironment } from "./src/server/environment";

readEnvironment(process.env);

const config: NextConfig = {
  // A local phone preview can forward a trusted LAN host to the loopback server.
  allowedDevOrigins: process.env.NODE_ENV === "development" && process.env.FRAMESETU_DEV_HOST
    ? [process.env.FRAMESETU_DEV_HOST]
    : [],
  poweredByHeader: false,
  transpilePackages: ["@framesetu/ui", "@framesetu/contracts", "@framesetu/operations-contracts"],
  devIndicators: false,
  async redirects() {
    return [{ source: "/discover", destination: "/creators", permanent: true }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
};
export default config;
