"use client";

/**
 * @deprecated Use `import ProductCard from "./ProductCard"` instead.
 * This wrapper is kept for backward compatibility and redirects to the unified `<ProductCard />`.
 */
import ProductCard, { Product } from "./ProductCard";
import { useProducts } from "./ProductsProvider";

const tmobileProduct: Product = {
  id: "tmobile-usa-official",
  title: "Official TikTok USA Pay-As-You-Go SIM",
  carrier: "T-Mobile USA",
  salePrice: 1799,
  originalPrice: 3500,
  rating: 4.9,
  reviewsCount: 7000,
  description:
    "Works for PayPal, US bank verification, genuine US phone numbers (+1), TikTok Live, and global roaming in 210+ countries without monthly contracts.",
  images: [
    "/product pictures/tikotk 2 .jpeg",
    "/product pictures/tiktok.jpeg",
  ],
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
    title: live?.name || tmobileProduct.title,
    description: live?.description || tmobileProduct.description,
    features: live?.features && live.features.length > 0 ? live.features : tmobileProduct.features,
    carrier: live?.category || tmobileProduct.carrier,
    salePrice: live ? live.price : tmobileProduct.salePrice,
    originalPrice: live?.originalPrice || tmobileProduct.originalPrice,
    images: live?.image
      ? [live.image, ...(tmobileProduct.images ? tmobileProduct.images.filter((img) => img !== live.image) : [])]
      : tmobileProduct.images,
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
