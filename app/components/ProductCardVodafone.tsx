"use client";

/**
 * @deprecated Use `import ProductCard from "./ProductCard"` instead.
 * This wrapper is kept for backward compatibility and redirects to the unified `<ProductCard />`.
 */
import ProductCard, { Product } from "./ProductCard";

const vodafoneProduct: Product = {
  id: "vodafone-uk-official",
  title: "Official Vodafone UK Pay-As-You-Go SIM",
  carrier: "Vodafone UK",
  salePrice: 3500,
  originalPrice: 6000,
  rating: 5.0,
  reviewsCount: 1248,
  description:
    "Works perfectly for TikTok Live in Pakistan, UK number verification for PayPal/Stripe, and international roaming without monthly contracts.",
  images: [
    "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg",
    "/vodafone/WhatsApp Image 2026-08-04 at 3.18.07 AM.jpeg",
    "/vodafone/WhatsApp Image 2026-08-04 at 3.19.15 AM.jpeg",
    "/vodafone/WhatsApp Image 2026-08-04 at 3.20.28 AM.jpeg",
    "/product pictures/Vodafone_img1_202304.jpg",
    "/vodafone/WhatsApp Image 2026-08-01 at 10.00.16 AM (2).jpeg",
  ],
  badge: "Best Seller",
  isStock: true,
};

export default function ProductCardVodafone({
  onOrderClick,
  onAddToCart,
}: {
  onOrderClick: (pkg: string, price: number) => void;
  onAddToCart?: (item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    carrier: string;
  }) => void;
}) {
  return (
    <ProductCard
      product={vodafoneProduct}
      onOrderClick={onOrderClick}
      onAddToCart={onAddToCart}
    />
  );
}
