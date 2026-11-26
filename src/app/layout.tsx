import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/constants";
import { getCities } from "@/lib/server";
import { StoreProvider } from "@/store/StoreProvider";
import "./globals.css";
import "./marketplace.css";
import "./polish.css";
import "./dropdown.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Book concerts, comedy & live events`, template: `%s | ${SITE.name}` },
  description:
    "Discover concerts, stand-up comedy, DJ nights and festivals in your city. Pick your exact seats and get instant e-tickets.",
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cities = await getCities();
  return (
    <html lang="en-IN" className={`${inter.variable} ${display.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE.name,
            url: SITE.url,
            email: SITE.supportEmail,
            contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SITE.supportEmail, telephone: SITE.supportPhone, areaServed: "IN" },
          }}
        />
        <StoreProvider>
          <Header cities={cities} />
          <main id="main" className="container">{children}</main>
          <Footer cities={cities} />
        </StoreProvider>
      </body>
    </html>
  );
}
