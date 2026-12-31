import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ShortlistProvider } from "../features/creators/useShortlist";
import { CustomerAccess } from "../features/customer/CustomerAccess";
import { CreatorProvider } from "../features/creators/CreatorSession";
import { creatorMode } from "../server/creator-auth";
import { fontVariables } from "../features/header/fonts";
import { InlineScript } from "../features/header/InlineScript";
import { THEME_COLOR, THEME_SCRIPT } from "../features/header/theme";
import { InstagramFloat } from "../features/social/InstagramFloat";
import { AppearanceSwitcher } from "../features/appearance/AppearanceSwitcher";
import { Snow } from "../features/snow/Snow";
import { PressEffect } from "../features/press/PressEffect";
import { typeVariables } from "../features/appearance/type-fonts";
import { readEnvironment } from "../server/environment";
import { pilot, showcase } from "../showcase";
import "./globals.css";

export const metadata: Metadata = {
  // Turns the relative addresses in page previews and canonical links into full ones.
  metadataBase: new URL(readEnvironment(process.env).publicOrigin),
  title: "FrameSetu",
  description: "Explore photography, films, makeup and artist portfolios across Raigad and Mumbai. Save and compare creators in the FrameSetu preview.",
  openGraph: {
    title: "FrameSetu | Every moment deserves its frame.",
    description: "Discover photography, films, makeup and artists. Preview creator portfolios and compare services.",
    siteName: "FrameSetu",
    type: "website",
    images: [{ url: "/media/share/framesetu.jpg", width: 1200, height: 630, alt: "FrameSetu · Every moment deserves its frame." }],
  },
  twitter: { card: "summary_large_image", images: ["/media/share/framesetu.jpg"] },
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
    <html lang="en" data-theme="light" className={showcase ? fontVariables : `${fontVariables} ${typeVariables}`} suppressHydrationWarning>
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body id="page-top" tabIndex={-1}>
        {pilot && <div className="pilot-notice" role="note">Test site · Sample creators and prices · No bookings or payments</div>}
        <CreatorProvider enabled={creatorMode !== "closed"}>
          <CustomerAccess><ShortlistProvider>{children}</ShortlistProvider></CustomerAccess>
        </CreatorProvider>
        <InstagramFloat />
        {!showcase && <AppearanceSwitcher />}
        <Snow />
        <PressEffect />
      </body>
    </html>
  );
}
