import type { NextConfig } from "next";
import { readEnvironment } from "./src/server/environment";

const environment = readEnvironment(process.env);
const showcase = environment.environment !== "local" || process.env.FRAMESETU_SHOWCASE === "1";

const config: NextConfig = {
  env: { NEXT_PUBLIC_FRAMESETU_SHOWCASE: showcase ? "1" : "0" },
  distDir: showcase && environment.environment === "local" ? ".next/showcase" :
    process.env.NODE_ENV === "development" && process.env.FRAMESETU_OTP_MODE === "2factor-test"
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
      { source: "/join", destination: "/creator/application", permanent: false },
      { source: "/creator", destination: "/creator/application", permanent: false },
      { source: "/about", destination: "/our-story", permanent: false },
      { source: "/faq", destination: "/help", permanent: false },
      { source: "/cookies", destination: "/privacy", permanent: false },
      { source: "/c/:path*", destination: "/creators", permanent: false },
      { source: "/creators/:area/:name", destination: "/creators", permanent: false },
      { source: "/locations/:town", destination: "/creators", permanent: false },
      { source: "/enquiry/new/:path*", destination: "/creators", permanent: false },
      { source: "/enquiry/status/:path*", destination: "/track", permanent: false },
      { source: "/account", destination: showcase ? "/shortlist" : "/account/saved", permanent: false },
      { source: "/en", destination: "/", permanent: false },
      { source: "/en/:path+", destination: "/:path+", permanent: false },
      ...(showcase ? [{ source: "/account/saved", destination: "/shortlist", permanent: false }] : []),
    ];
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/brand/icons/favicon.ico" }];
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
