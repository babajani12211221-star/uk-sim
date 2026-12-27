import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";
import CartProvider from "./components/CartProvider";
import { ProductsProvider } from "./components/ProductsProvider";
import AnalyticsTracker from "./components/AnalyticsTracker";
import { getSiteUrl } from "../lib/siteUrl";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["500", "600", "700", "800", "900"],
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: "#E11D74",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "UK SIM in Pakistan (Starting Rs. 1,700) | Buy UK & TikTok Live SIM | uk-sims.pk",
    template: "%s | uk-sims.pk",
  },
  description:
    "Buy original UK SIM card in Pakistan starting from Rs. 1,700 with Free Cash on Delivery. Vodafone UK, Giffgaff UK & TikTok Live SIMs for Wise, PayPal & Bank OTPs. Order online at uk-sims.pk.",
  keywords: [
    "uk sim",
    "uk sim in pakistan",
    "uk sim price in pakistan",
    "uk sim for tiktok live price in pakistan",
    "uk sim buy online",
    "uk sim online order",
    "buy UK SIM in Pakistan",
    "UK SIM card Pakistan",
    "Giffgaff UK SIM Pakistan",
    "Vodafone UK SIM Pakistan",
    "TikTok Live SIM Pakistan",
    "PayPal verification SIM",
    "UK banking OTP SIM",
    "USA SIM card Pakistan",
  ],
  openGraph: {
    title: "Buy Genuine UK & USA SIM Cards in Pakistan | uk-sims.pk",
    description:
      "Genuine UK & USA physical SIM cards with Free Cash on Delivery across Pakistan. Independent reseller offering instant SMS OTP for Wise, PayPal, Monzo & Banking Apps.",
    url: siteUrl,
    siteName: "uk-sims.pk",
    type: "website",
    locale: "en_PK",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "UK & USA SIM Cards in Pakistan - uk-sims.pk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy UK & USA SIM Cards in Pakistan | uk-sims.pk",
    description:
      "Genuine UK & USA SIM cards with Free Cash on Delivery across Pakistan. Instant OTP verification for international banking.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    shortcut: "/favicon-32x32.png",
    apple: "/apple-touch-icon.png",
  },
  verification: {
    google: ["google8818da9a874d79a5"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      "name": "uk-sims.pk",
      "url": siteUrl,
      "logo": `${siteUrl}/icon.svg`,
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+92-300-1234567",
        "contactType": "customer service",
        "areaServed": "PK",
        "availableLanguage": ["Urdu", "English"]
      }
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      "url": siteUrl,
      "name": "uk-sims.pk",
      "publisher": {
        "@id": `${siteUrl}/#organization`
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": `${siteUrl}/products?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "Product",
      "@id": `${siteUrl}/#product-vodafone`,
      "name": "Genuine Vodafone UK Pay-As-You-Go Physical SIM Card",
      "image": `${siteUrl}/og-image.jpg`,
      "description": "Pre-activated genuine Vodafone UK physical SIM card sold by uk-sims.pk (Independent Reseller). Free Cash on Delivery (COD). Instant SMS OTP verification for Wise, PayPal, Monzo & TikTok Live.",
      "sku": "vodafone-uk-official",
      "brand": {
        "@type": "Brand",
        "name": "Vodafone UK"
      },
      "offers": {
        "@type": "Offer",
        "url": `${siteUrl}/products/vodafone-uk-official`,
        "priceCurrency": "PKR",
        "price": "3700",
        "priceValidUntil": "2027-12-31",
        "validFrom": "2024-01-01",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "uk-sims.pk"
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "PK",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 7,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": "0",
            "currency": "PKR"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "PK"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 1,
              "unitCode": "DAY"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 1,
              "maxValue": 3,
              "unitCode": "DAY"
            }
          }
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "148",
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": [
        {
          "@type": "Review",
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "5",
            "bestRating": "5"
          },
          "author": {
            "@type": "Person",
            "name": "Ali Hassan"
          },
          "reviewBody": "Received genuine Vodafone UK SIM within 2 days in Lahore. Wise & OTP work perfectly.",
          "datePublished": "2024-02-15"
        }
      ]
    }
  ]
}; 

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${jakarta.variable} ${outfit.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="shortcut icon" href="/favicon-32x32.png" />
      </head>
      <body className="min-h-full flex flex-col overflow-x-clip font-sans bg-slate-50 text-slate-900 selection:bg-pink-500 selection:text-white" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AnalyticsTracker />
        <ProductsProvider>
          <CartProvider>{children}</CartProvider>
        </ProductsProvider>
      </body>
    </html>
  );
}
