import type { Metadata, Viewport } from "next";
import { Archivo_Black, Public_Sans } from "next/font/google";
import { HALLOWEEN_THEME_SCRIPT } from "@/lib/halloween";
import { SITE, getSiteUrl } from "@/lib/site";
import "./globals.css";
import "./halloween.css";
import "./halloween-horror.css";

// The site's one typeface (headings, body, labels): Public Sans, a civic face made for government services.
const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  display: "swap",
});

// The wordmark, as in the mobile app's header.
const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "CORDOVA RISKQ",
    "Cordova Cebu",
    "emergency app",
    "SOS",
    "incident reporting",
    "evacuation centers",
    "Android APK",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_PH",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  // The white navbar sits at the top of the screen; the page itself is dark.
  themeColor: "#ffffff",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The page ships in the normal design; the inline script adds "halloween"
    // during the season, before first paint. Without JavaScript the site
    // stays normal all year (reading the date here would make the page dynamic).
    <html
      lang="en"
      className={`${publicSans.variable} ${archivoBlack.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HALLOWEEN_THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
