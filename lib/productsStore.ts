import { prisma } from "./prisma";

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
  isBestSeller?: boolean;
}

export const INITIAL_MOCK_PRODUCTS: ProductItem[] = [
  {
    id: "vodafone-uk-official",
    name: "Official Vodafone UK Pay-As-You-Go SIM Card",
    category: "Vodafone UK",
    price: 3700,
    originalPrice: 6000,
    rating: 5.0,
    reviewsCount: 8500,
    image: "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg",
    description: "Factory sealed physical Vodafone UK SIM. Zero monthly contract. Guaranteed UK OTPs, Wise, Monzo, and PayPal UK accounts.",
    isBestSeller: true,
  },
  {
    id: "tmobile-usa-official",
    name: "Pay-As-You-Go SIM — UK sim card TikTok Live & Monetization",
    category: "Vodafone UK",
    price: 1799,
    originalPrice: 3500,
    rating: 4.9,
    reviewsCount: 7000,
    image: "/product pictures/tikotk 2 .jpeg",
    description: "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization. Note: This SIM card does not receive OTP or SMS verification codes.",
    isBestSeller: true,
  },
  {
    id: "tmobile-usa-official-10500",
    name: "Official T-Mobile USA Pay-As-You-Go SIM Card",
    category: "T-Mobile USA",
    price: 10500,
    originalPrice: 15000,
    rating: 4.9,
    reviewsCount: 4800,
    image: "/product pictures/tikotk 2 .jpeg",
    description: "Official physical T-Mobile USA SIM with full US (+1) mobile number. Global roaming in 210+ countries, pre-activated for US banking OTPs, Wise, PayPal US, Stripe, and US TikTok Live.",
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
    description: "Dedicated USA SIM Card designed exclusively for Pakistani TikTokers to unlock USA-only audience targeting, maximize your RPM earnings, and go LIVE on TikTok with a genuine US number (+1).",
    isBestSeller: true,
  },
];

function mapPrismaProduct(p: Record<string, unknown>): ProductItem {
  return {
    id: String(p.id || ""),
    name: String(p.name || ""),
    category: String(p.category || ""),
    price: Number(p.price || 0),
    originalPrice: Number(p.originalPrice || 0),
    rating: Number(p.rating || 5.0),
    reviewsCount: Number(p.reviewsCount || 0),
    image: String(p.image || ""),
    description: String(p.description || ""),
    isBestSeller: Boolean(p.isBestSeller),
  };
}

export async function getStoredProductsAsync(): Promise<ProductItem[]> {
  try {
    const dbProducts = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    if (dbProducts.length === 0) {
      return INITIAL_MOCK_PRODUCTS;
    }

    return dbProducts.map(mapPrismaProduct);
  } catch (err) {
    console.error("[Prisma ORM Warning] Using fallback initial products:", err);
    return INITIAL_MOCK_PRODUCTS;
  }
}

export async function getProductBySlug(id: string): Promise<ProductItem | null> {
  try {
    const dbProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!dbProduct) {
      return INITIAL_MOCK_PRODUCTS.find((p) => p.id === id) || null;
    }
    return mapPrismaProduct(dbProduct);
  } catch {
    return INITIAL_MOCK_PRODUCTS.find((p) => p.id === id) || null;
  }
}

export async function addProductAsync(
  newProductData: Omit<ProductItem, "id">
): Promise<ProductItem> {
  try {
    const newId = `product-${Date.now()}`;
    const created = await prisma.product.create({
      data: {
        id: newId,
        name: newProductData.name,
        category: newProductData.category,
        price: newProductData.price,
        originalPrice: newProductData.originalPrice,
        rating: newProductData.rating || 5.0,
        reviewsCount: newProductData.reviewsCount || 0,
        image: newProductData.image,
        description: newProductData.description,
        isBestSeller: newProductData.isBestSeller || false,
      },
    });

    return mapPrismaProduct(created);
  } catch (err) {
    console.error("[Prisma ORM Error] Failed to add product:", err);
    throw err;
  }
}

export function addProduct(newProductData: Omit<ProductItem, "id">): ProductItem {
  const tempId = `product-${Date.now()}`;
  const tempProduct: ProductItem = { id: tempId, ...newProductData };

  addProductAsync(newProductData).catch((err) =>
    console.error("[Prisma Sync Error] Background addProduct failed:", err)
  );

  return tempProduct;
}

export async function updateProduct(
  id: string,
  updatedFields: Partial<ProductItem>
): Promise<ProductItem | null> {
  try {
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(updatedFields.name !== undefined && { name: updatedFields.name }),
        ...(updatedFields.category !== undefined && { category: updatedFields.category }),
        ...(updatedFields.price !== undefined && { price: updatedFields.price }),
        ...(updatedFields.originalPrice !== undefined && { originalPrice: updatedFields.originalPrice }),
        ...(updatedFields.rating !== undefined && { rating: updatedFields.rating }),
        ...(updatedFields.reviewsCount !== undefined && { reviewsCount: updatedFields.reviewsCount }),
        ...(updatedFields.image !== undefined && { image: updatedFields.image }),
        ...(updatedFields.description !== undefined && { description: updatedFields.description }),
        ...(updatedFields.isBestSeller !== undefined && { isBestSeller: updatedFields.isBestSeller }),
      },
    });

    return mapPrismaProduct(updated);
  } catch (err) {
    console.error(`[Prisma ORM Error] Failed to update product ${id}:`, err);
    return null;
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  try {
    await prisma.product.delete({
      where: { id },
    });
    return true;
  } catch (err) {
    console.error(`[Prisma ORM Error] Failed to delete product ${id}:`, err);
    return false;
  }
}
