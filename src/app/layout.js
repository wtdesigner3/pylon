import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-jakarta",
  display: "swap",
});

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/poppins-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata() {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://pylonbath.in").replace(/\/$/, "");
  let favicon = "/uploads/fev-icon.png";
  let gscKey = "0C7lBi-_fmVOY9Rfq0ZOFo32iicWnW1Gzk-n0WnVqKs";

  if (process.env.MONGO_URI && process.env.MONGO_URI !== "YOUR_NEW_MONGODB_CONNECTION_STRING") {
    try {
      const { connectDB } = await import("@/lib/db");
      const { default: GlobalSetting } = await import("@/app/models/GlobalSetting");
      await connectDB();
      const settings = await GlobalSetting.findOne().select("favicon googleSearchConsoleKey").lean();
      if (settings?.favicon) favicon = settings.favicon;
      if (settings?.googleSearchConsoleKey) gscKey = settings.googleSearchConsoleKey;
    } catch {
      // Safe fallback during initial build before DB is connected
    }
  }

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Pylon Bath Fittings | Precision Bathroom Faucets & Accessories Manufacturer India",
      template: "%s | Pylon Bath Fittings",
    },
    description:
      "Pylon Industries manufactures solid-brass quarter-turn ceramic disc bathroom faucets, showers, SS-304 accessories, and architectural floor drainers in Delhi, India.",
    icons: {
      icon: favicon,
    },
    verification: gscKey ? { google: gscKey } : undefined,
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Pylon Bath Fittings",
      url: baseUrl,
      images: [
        {
          url: "/uploads/catalogue-2026/hero-faucet.jpeg",
          width: 1200,
          height: 630,
          alt: "Pylon Bath Fittings — Luxury Bathroom Faucets & Fittings",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({ children }) {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://pylonbath.in").replace(/\/$/, "");

  const organizationLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Pylon Industries — Pylon Bath Fittings",
    url: baseUrl,
    logo: `${baseUrl}/uploads/logo.png`,
    image: `${baseUrl}/uploads/catalogue-2026/hero-faucet.jpeg`,
    description:
      "Manufacturer and wholesale supplier of luxury solid-brass bathroom faucets, single-lever mixers, showers, SS-304 accessories, and floor drainers in Delhi, India.",
    telephone: "+91-9873253613",
    email: "info@pylonbathware.com",
    openingHours: "Mo-Sa 10:00-19:00",
    address: {
      "@type": "PostalAddress",
      streetAddress: "T2/142, Phase 1, Industrial Area, Mangolpuri",
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      postalCode: "110085",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 28.686623,
      longitude: 77.088055,
    },
    sameAs: [
      "https://www.facebook.com/PylonBathIndustries",
      "https://www.instagram.com/pylon_bath",
    ],
  };

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${poppins.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-white text-slate-900 antialiased">
        <Script
          id="pylon-org-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        {children}
      </body>
    </html>
  );
}
