import "../globals.css";
import "../site.css";
import { googleSiteVerification, siteUrl } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(siteUrl),
  ...(googleSiteVerification && { verification: { google: googleSiteVerification } }),
  robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function EnRootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
