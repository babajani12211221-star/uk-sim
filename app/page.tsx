"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import ProductCard, { Product } from "./components/ProductCard";
import CountdownPromo from "./components/CountdownPromo";
import FeaturesGrid from "./components/FeaturesGrid";
import Testimonials from "./components/Testimonials";
import PhotoReviews from "./components/PhotoReviews";
import FAQAccordion from "./components/FAQAccordion";
import { useCart } from "./components/CartProvider";
import { useProducts } from "./components/ProductsProvider";
import { getSiteUrl } from "../lib/siteUrl";
import Footer from "./components/Footer";
import StatsCounterStrip from "./components/StatsCounterStrip";
import Script from "next/script";

const CheckoutModal = dynamic(() => import("./components/CheckoutModal"), { ssr: false });
const Chatbot = dynamic(() => import("./components/Chatbot"), { ssr: false });
const SalesToast = dynamic(() => import("./components/SalesToast"), { ssr: false });

// Structured Product Data for Homepage (Vodafone UK & Giffgaff UK — images only, no videos)
const homeProducts: Product[] = [
  {
    id: "vodafone-uk-official",
    title: "Official Vodafone UK Pay-As-You-Go SIM Card",
    carrier: "Vodafone UK",
    salePrice: 4000,
    originalPrice: 5970,
    rating: 5.0,
    reviewsCount: 8500,
    description:
      "Factory sealed physical Vodafone UK SIM. Zero monthly contract. Guaranteed UK OTPs, Wise, Monzo, and PayPal UK accounts.",
    features: [
      "Pre-activated physical SIM card — ready for immediate use.",
      "100% Free Incoming Verification SMS (Bank OTP, Wise, PayPal, TikTok).",
      "No monthly contracts or hidden subscription fees.",
    ],
    images: [
      "https://res.cloudinary.com/taapos1s/image/upload/v1796805505/uk_sim_website/1001615779-1796805505051.jpg",
    ],
    isStock: true,
  },
  {
    id: "giffgaff-uk-sim",
    title: "Giffgaff UK SIM Card in Pakistan",
    carrier: "Giffgaff UK",
    salePrice: 1700,
    originalPrice: 3400,
    rating: 4.8,
    reviewsCount: 95,
    description:
      "Official Giffgaff UK SIM Card delivered across Pakistan. Ideal for TikTok Live, UK banking OTPs, and PayPal verification.",
    features: [
      "Pre-activated physical SIM card — ready for immediate use.",
      "100% Free Incoming Verification SMS (Bank OTP, Wise, PayPal, TikTok).",
      "No monthly contracts or hidden subscription fees.",
    ],
    images: [
      "https://res.cloudinary.com/taapos1s/image/upload/v1796805712/uk_sim_website/1001615711-1796805712380.jpg",
    ],
    isStock: true,
  },
];

const merchantReturnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "PK",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 7,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/FreeReturn",
};

const shippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: {
    "@type": "MonetaryAmount",
    value: "0",
    currency: "PKR",
  },
  shippingDestination: {
    "@type": "DefinedRegion",
    addressCountry: "PK",
  },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: {
      "@type": "QuantitativeValue",
      minValue: 0,
      maxValue: 1,
      unitCode: "DAY",
    },
    transitTime: {
      "@type": "QuantitativeValue",
      minValue: 1,
      maxValue: 3,
      unitCode: "DAY",
    },
  },
};

// JSON-LD Structured Data
const productSchemaVodafone = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Official Vodafone UK Pay-As-You-Go SIM Card",
  description:
    "Factory sealed physical Vodafone UK SIM. Zero monthly contract. Guaranteed UK OTPs, Wise, Monzo, and PayPal UK accounts.",
  sku: "vodafone-uk-official",
  brand: { "@type": "Brand", name: "Vodafone UK" },
  offers: {
    "@type": "Offer",
    url: `${getSiteUrl()}/products/vodafone-uk-official`,
    price: "4000",
    priceCurrency: "PKR",
    priceValidUntil: "2027-12-31",
    validFrom: "2024-01-01",
    itemCondition: "https://schema.org/NewCondition",
    availability: "https://schema.org/InStock",
    seller: {
      "@type": "Organization",
      name: "UK SIMs Pakistan",
    },
    hasMerchantReturnPolicy: merchantReturnPolicy,
    shippingDetails: shippingDetails,
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "5.0",
    reviewCount: "8500",
    bestRating: "5",
    worstRating: "1",
  },
  review: [
    {
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: "5",
        bestRating: "5",
      },
      author: {
        "@type": "Person",
        name: "Ali Hassan",
      },
      reviewBody: "Excellent Vodafone UK SIM. Received within 2 days in Lahore and OTP works flawlessly.",
      datePublished: "2024-02-15",
    },
  ],
  image: "https://res.cloudinary.com/taapos1s/image/upload/v1796805505/uk_sim_website/1001615779-1796805505051.jpg",
};

const productSchemaTikTok = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Giffgaff UK SIM Card in Pakistan",
  description:
    "Official Giffgaff UK SIM Card delivered across Pakistan. Ideal for TikTok Live, UK banking OTPs, and PayPal verification.",
  sku: "giffgaff-uk-sim",
  brand: { "@type": "Brand", name: "Giffgaff UK" },
  offers: {
    "@type": "Offer",
    url: `${getSiteUrl()}/products/giffgaff-uk-sim`,
    price: "1700",
    priceCurrency: "PKR",
    priceValidUntil: "2027-12-31",
    validFrom: "2024-01-01",
    itemCondition: "https://schema.org/NewCondition",
    availability: "https://schema.org/InStock",
    seller: {
      "@type": "Organization",
      name: "UK SIMs Pakistan",
    },
    hasMerchantReturnPolicy: merchantReturnPolicy,
    shippingDetails: shippingDetails,
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    reviewCount: "95",
    bestRating: "5",
    worstRating: "1",
  },
  review: [
    {
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: "5",
        bestRating: "5",
      },
      author: {
        "@type": "Person",
        name: "Usman Khan",
      },
      reviewBody: "Genuine Giffgaff UK SIM card. Works smoothly for TikTok Live and UK OTP verification.",
      datePublished: "2024-03-10",
    },
  ],
  image: "https://res.cloudinary.com/taapos1s/image/upload/v1796805712/uk_sim_website/1001615711-1796805712380.jpg",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Do I need a UK passport to purchase a UK SIM?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No, you do not need a UK passport. Our Vodafone UK SIM cards are pre-registered and pre-activated. Simply insert the SIM into any unlocked phone and you are ready to go.",
      },
    },
    {
      "@type": "Question",
      name: "What are the Vodafone SIM delivery schedule for Pakistan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We ship across all major cities in Pakistan including Karachi, Lahore, Islamabad. Standard delivery takes 2-3 business days. Express next-day delivery is available for Karachi and Lahore.",
      },
    },
    {
      "@type": "Question",
      name: "How do I top up or recharge my SIM card?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can top up your Vodafone UK or T-Mobile USA SIM using the official carrier app, their website, or through third-party top-up services.",
      },
    },
    {
      "@type": "Question",
      name: "Are these official authorized SIM cards?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, all our SIM cards are 100% genuine, factory-sealed, and sourced directly from Vodafone UK and T-Mobile USA through authorized distribution channels.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use the SIM for TikTok Live streaming?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolute! Both Vodafone UK and T-Mobile USA SIM cards are fully compatible with TikTok Live. The T-Mobile USA SIM provides a US IP address.",
      },
    },
  ],
};

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState("");
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [selectedCarrier, setSelectedCarrier] = useState<string | undefined>(undefined);

  // Global Cart & Live Products State
  const { addToCart } = useCart();
  const { products: liveProducts } = useProducts();

  // Sync live updates (title, prices, images, description) from DB store; keep images only (no videos)
  const dynamicHomeProducts = homeProducts.map((p) => {
    const matched = liveProducts.find((lp) => lp.id === p.id);
    if (!matched) return p;
    return {
      ...p,
      title: matched.name || p.title,
      description: matched.description || p.description,
      features: matched.features && matched.features.length > 0 ? matched.features : p.features,
      carrier: matched.category || p.carrier,
      salePrice: matched.price || p.salePrice,
      originalPrice: matched.originalPrice || p.originalPrice || (matched.price ? matched.price * 1.5 : 4000),
      rating: matched.rating || p.rating,
      reviewsCount: matched.reviewsCount || p.reviewsCount,
      images: matched.image ? [matched.image] : p.images,
    };
  });

  const openCheckout = (pkg?: string, price?: number, image?: string, carrier?: string) => {
    if (pkg) setSelectedPkg(pkg);
    if (price) setSelectedPrice(price);
    setSelectedImage(image);
    setSelectedCarrier(carrier);
    setModalOpen(true);
  };

  return (
    <>
      <Script
        id="schema-vodafone"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchemaVodafone),
        }}
      />
      <Script
        id="schema-tiktok"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchemaTikTok),
        }}
      />
      <Script
        id="schema-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <header>
        <Navbar onOrderClick={() => openCheckout()} />
      </header>

      <main className="flex-1">
        <Hero onOrderClick={() => openCheckout()} />
        <Marquee />

        {/* Dynamic Product Cards Rendering */}
        {dynamicHomeProducts.map((product, index) => (
          <article key={product.id}>
            <ProductCard
              product={product}
              onOrderClick={(pkg, price, image, id, carrier) => openCheckout(pkg, price, image, carrier)}
              onAddToCart={addToCart}
              layoutReverse={index % 2 !== 0}
            />
          </article>
        ))}

        <CountdownPromo onOrderClick={() => openCheckout()} />
        <FeaturesGrid />
        <StatsCounterStrip />
        <PhotoReviews />
        <Testimonials />
        <FAQAccordion />
      </main>

      <Footer />

      <Chatbot onOrderClick={() => openCheckout()} />
      <SalesToast />

      <CheckoutModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedPackage={selectedPkg}
        selectedPrice={selectedPrice}
        selectedImage={selectedImage}
        selectedCarrier={selectedCarrier}
      />
    </>
  );
}
