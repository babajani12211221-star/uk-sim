"use client";

/**
 * @deprecated Use `import ProductCard from "./ProductCard"` instead.
 * This wrapper is kept for backward compatibility and redirects to the unified `<ProductCard />`.
 */
import ProductCard, { Product } from "./ProductCard";
import { useProducts } from "./ProductsProvider";

const tmobileProduct: Product = {
  id: "tmobile-usa-official",
  title: "Official T-Mobile USA Pay-As-You-Go SIM",
  carrier: "T-Mobile USA",
  salePrice: 10500,
  originalPrice: 15000,
  rating: 4.9,
  reviewsCount: 180,
  description:
    "Works for PayPal, US bank verification, genuine US phone numbers (+1), TikTok Live, and global roaming in 210+ countries without monthly contracts.",
  images: [
    "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.45 AM.jpeg",
    "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.44 AM.jpeg",
    "/t-mobile/images (1).jpg",
    "/t-mobile/images (7).jpg",
    "/t-mobile/new-iphone-purchase-came-with-four-extra-sim-cards-v0-2pp8piqk1pcc1.webp",
    "/WhatsApp Image 2026-08-04 at 3.28.43 AM.jpeg",
  ],
  badge: "US Carrier",
  isStock: true,
};

export default function ProductCardTMobile({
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
  const { getProductById } = useProducts();
  const live = getProductById("tmobile-usa-official");

  const productData: Product = {
    ...tmobileProduct,
    salePrice: live ? live.price : tmobileProduct.salePrice,
    originalPrice: live?.originalPrice || tmobileProduct.originalPrice,
  };

  return (
    <ProductCard
      product={productData}
      onOrderClick={onOrderClick}
      onAddToCart={onAddToCart}
      layoutReverse
    />
  );
}
