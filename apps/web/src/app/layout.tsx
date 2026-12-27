import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "../features/header/fonts";
import { InlineScript } from "../features/header/InlineScript";
import { THEME_COLOR, THEME_SCRIPT } from "../features/header/theme";
import { InstagramFloat } from "../features/social/InstagramFloat";
import { AppearanceSwitcher } from "../features/appearance/AppearanceSwitcher";
import { typeVariables } from "../features/appearance/type-fonts";
import { readEnvironment } from "../server/environment";
import "./globals.css";

export const metadata: Metadata = {
  // Turns the relative addresses in page previews and canonical links into full ones.
  metadataBase: new URL(readEnvironment(process.env).publicOrigin),
  title: "FrameSetu",
  icons: {
    icon: [
      { url: "/brand/icons/favicon.ico", sizes: "any" },
      { url: "/brand/icons/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/icons/apple-touch-icon.png",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEME_COLOR.light,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${fontVariables} ${typeVariables}`} suppressHydrationWarning>
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body id="page-top" tabIndex={-1}>
        {children}
        <InstagramFloat />
        <AppearanceSwitcher />
      </body>
    </html>
  );
}
