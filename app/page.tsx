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

// Structured Product Data for Homepage
const homeProducts: Product[] = [
  {
    id: "vodafone-uk-tiktok",
    title: "Pay-As-You-Go SIM — UK sim card TikTok Live & Monetization",
    carrier: "Vodafone UK",
    salePrice: 1799,
    originalPrice: 3500,
    rating: 4.9,
    reviewsCount: 7000,
    description:
      "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization. Important Note: This SIM card does not receive OTP or SMS verification codes.",
    features: [
      "TikTok LIVE, YouTube LIVE & BIGO LIVE",
      "TikTok Monetization & Live Features",
      "Pay-As-You-Go with Zero Monthly Contract",
      "No OTP / SMS Verification Support",
    ],
    images: [
      "/1st card landing page/1.mp4",
      "/1st card landing page/2.jpeg",
      "/product pictures/uk 1799.jpeg",
    ],
    isStock: true,
  },
  {
    id: "vodafone-uk-official",
    title: "🇬🇧 UK TIKTOK LIVE SIM – اب LIVE آنے کا وقت ہے! 🔴",
    carrier: "UK SIM",
    salePrice: 2000,
    originalPrice: 4000,
    rating: 5.0,
    reviewsCount: 8500,
    description: `کیا آپ بھی TikTok پر LIVE آنا چاہتے ہیں؟ 🎥

اب اپنی TikTok LIVE journey کے لیے حاصل کریں Limited-Purpose UK SIM، جو خاص طور پر TikTok LIVE کے مقصد کے لیے ہے۔

✨ TikTok LIVE کے لیے مخصوص SIM
📱 آسان آرڈر کی سہولت
🇬🇧 UK SIM
🚚 پاکستان بھر میں ڈیلیوری

🌐 Website: www.uksims.pk

🔥 آج ہی آرڈر کریں!

⚠️ Important Note: یہ SIM صرف بیان کردہ TikTok LIVE مقصد کے لیے ہے۔ اس پر عام کال، SMS یا OTP سروس دستیاب نہیں۔ TikTok LIVE کا آپشن اکاؤنٹ کی eligibility اور TikTok کی پالیسیز کے مطابق ہوتا ہے۔ LIVE یا monetization کی ضمانت نہیں دی جاتی۔`,
    features: [
      "✨ TikTok LIVE کے لیے مخصوص SIM",
      "📱 آسان آرڈر کی سہولت",
      "🇬🇧 UK SIM (Limited-Purpose)",
      "🚚 پاکستان بھر میں ڈیلیوری",
    ],
    images: [
      "/home 2nd product/1.mp4",
      "/home 2nd product/2.mp4",
      "/home 2nd product/3.jpeg",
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
  name: "UK TikTok LIVE SIM Card",
  description:
    "Genuine UK TikTok LIVE SIM card. Pre-activated, delivered in Pakistan.",
  sku: "vodafone-uk-official",
  brand: { "@type": "Brand", name: "UK SIM" },
  offers: {
    "@type": "Offer",
    url: `${getSiteUrl()}/products/vodafone-uk-official`,
    price: "2000",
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
  image: `${getSiteUrl()}/vodafone/WhatsApp%20Image%202026-08-04%20at%203.18.06%20AM.jpeg`,
};

const productSchemaTikTok = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Pay-As-You-Go SIM — UK sim card TikTok Live & Monetization",
  description:
    "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization.",
  sku: "vodafone-uk-tiktok",
  brand: { "@type": "Brand", name: "Vodafone UK" },
  offers: {
    "@type": "Offer",
    url: `${getSiteUrl()}/products/vodafone-uk-tiktok`,
    price: "1799",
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
    ratingValue: "4.9",
    reviewCount: "7000",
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
      reviewBody: "Genuine US (+1) SIM card. Roaming worked right out of the box for US PayPal and TikTok.",
      datePublished: "2024-03-10",
    },
  ],
  image: `${getSiteUrl()}/product%20pictures/tikotk%202%20.jpeg`,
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

  // Merge live updates (prices, stock) from DB store while preserving tailored homepage product content
  const dynamicHomeProducts = homeProducts.map((p) => {
    const matched = liveProducts.find((lp) => lp.id === p.id);
    if (!matched) return p;
    return {
      ...p,
      title: p.title || matched.name,
      description: p.description || matched.description,
      features: p.features && p.features.length > 0 ? p.features : matched.features,
      carrier: p.carrier || matched.category,
      salePrice: p.salePrice || matched.price,
      originalPrice: p.originalPrice || matched.originalPrice || (matched.price ? matched.price * 1.5 : 4000),
      rating: matched.rating || p.rating,
      reviewsCount: matched.reviewsCount || p.reviewsCount,
      images: p.images && p.images.length > 0
        ? p.images
        : matched.image
        ? [matched.image]
        : p.images,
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
