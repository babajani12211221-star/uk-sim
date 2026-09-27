"use client";

/**
 * @deprecated Use `import ProductCard from "./ProductCard"` instead.
 * This wrapper is kept for backward compatibility and redirects to the unified `<ProductCard />`.
 */
import ProductCard, { Product } from "./ProductCard";
import { useProducts } from "./ProductsProvider";

const vodafoneProduct: Product = {
  id: "vodafone-uk-official",
  title: "Official Vodafone UK Pay-As-You-Go SIM",
  carrier: "Vodafone UK",
  salePrice: 3700,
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
  const { getProductById } = useProducts();
  const live = getProductById("vodafone-uk-official");

  const productData: Product = {
    ...vodafoneProduct,
    title: live?.name || vodafoneProduct.title,
    description: live?.description || vodafoneProduct.description,
    features: live?.features && live.features.length > 0 ? live.features : vodafoneProduct.features,
    carrier: live?.category || vodafoneProduct.carrier,
    salePrice: live ? live.price : vodafoneProduct.salePrice,
    originalPrice: live?.originalPrice || vodafoneProduct.originalPrice,
    images: live?.image
      ? [live.image, ...(vodafoneProduct.images ? vodafoneProduct.images.filter((img) => img !== live.image) : [])]
      : vodafoneProduct.images,
  };

  return (
    <ProductCard
      product={productData}
      onOrderClick={onOrderClick}
      onAddToCart={onAddToCart}
    />
  );
}
