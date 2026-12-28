import type { NextConfig } from "next";
import { readEnvironment } from "./src/server/environment";

readEnvironment(process.env);

const config: NextConfig = {
  distDir: process.env.NODE_ENV === "development" && process.env.FRAMESETU_OTP_MODE === "2factor-test"
    ? ".next/creator-sms" : ".next",
  // A local phone preview can forward a trusted LAN host to the loopback server.
  allowedDevOrigins: process.env.NODE_ENV === "development" && process.env.FRAMESETU_DEV_HOST
    ? [process.env.FRAMESETU_DEV_HOST, "127.0.0.1"]
    : [],
  poweredByHeader: false,
  transpilePackages: ["@framesetu/functions", "@framesetu/database", "@framesetu/ui", "@framesetu/contracts", "@framesetu/operations-contracts"],
  devIndicators: false,
  async redirects() {
    return [
      { source: "/discover", destination: "/creators", permanent: true },
      { source: "/sign-in", destination: "/?dialog=sign-in", permanent: false },
    ];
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
