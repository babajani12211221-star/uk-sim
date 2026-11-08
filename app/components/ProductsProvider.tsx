"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  features?: string[];
  isBestSeller?: boolean;
}

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: "vodafone-uk-official",
    name: "🇬🇧 UK TIKTOK LIVE SIM – اب LIVE آنے کا وقت ہے! 🔴",
    category: "UK SIM",
    price: 2000,
    originalPrice: 4000,
    rating: 5.0,
    reviewsCount: 8500,
    image: "/home 2nd product/3.jpeg",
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
    isBestSeller: true,
  },
  {
    id: "vodafone-uk-tiktok",
    name: "Pay-As-You-Go SIM — UK sim card TikTok Live & Monetization",
    category: "Vodafone UK",
    price: 1799,
    originalPrice: 3500,
    rating: 4.9,
    reviewsCount: 7000,
    image: "/product pictures/tikotk 2 .jpeg",
    description:
      "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization. Note: This SIM card does not receive OTP or SMS verification codes.",
    isBestSeller: true,
  },
  {
    id: "tmobile-usa-official",
    name: "Official T-Mobile USA Pay-As-You-Go SIM Card",
    category: "T-Mobile USA",
    price: 10500,
    originalPrice: 15000,
    rating: 4.9,
    reviewsCount: 4800,
    image: "/product pictures/tikotk 2 .jpeg",
    description:
      "Official physical T-Mobile USA SIM with full US (+1) mobile number. Global roaming in 210+ countries, pre-activated for US banking OTPs, Wise, PayPal US, Stripe, and US TikTok Live.",
    isBestSeller: true,
  },
  {
    id: "usa-tiktok-rpm-sim",
    name: "USA SIM Card for Only TikTok Audience Target & Increase RPM",
    category: "T-Mobile USA",
    price: 2000,
    originalPrice: 4500,
    rating: 4.9,
    reviewsCount: 214,
    image: "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.44 AM.jpeg",
    description:
      "USA SIM Card (+1) for TikTok Shop, TikTok Live & Monetization. Earn in USD with USA Audience targeting and High RPM content strategy. Best for USA TikTok account setup, dropshipping stores, affiliate marketing, digital products, and faceless USA content. Limited stock available. Contact: 0340-8219725.",
    isBestSeller: true,
  },
];

interface ProductsContextType {
  products: ProductItem[];
  loading: boolean;
  refetchProducts: () => Promise<void>;
  getProductById: (id: string) => ProductItem | undefined;
  getProductPrice: (id: string, fallbackPrice?: number) => number;
}

const ProductsContext = createContext<ProductsContextType>({
  products: INITIAL_PRODUCTS,
  loading: false,
  refetchProducts: async () => {},
  getProductById: () => undefined,
  getProductPrice: (_, fallback) => fallback || 3700,
});

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      }
    } catch (err) {
      console.error("[ProductsProvider] Error fetching live products:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const getProductById = useCallback(
    (id: string) => {
      const normalized = id.toLowerCase().trim();
      return products.find(
        (p) =>
          p.id.toLowerCase() === normalized ||
          p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalized ||
          (normalized.length > 3 && p.id.toLowerCase().includes(normalized)) ||
          (normalized.length > 3 && normalized.includes(p.id.toLowerCase()))
      );
    },
    [products]
  );

  const getProductPrice = useCallback(
    (id: string, fallbackPrice = 3700) => {
      const prod = getProductById(id);
      return prod ? prod.price : fallbackPrice;
    },
    [getProductById]
  );

  return (
    <ProductsContext.Provider
      value={{
        products,
        loading,
        refetchProducts: fetchProducts,
        getProductById,
        getProductPrice,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductsContext);
}
