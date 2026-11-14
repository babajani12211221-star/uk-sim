import { prisma, isDatabaseConfigured } from "./prisma";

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

export const INITIAL_MOCK_PRODUCTS: ProductItem[] = [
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
    description: "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization. Note: This SIM card does not receive OTP or SMS verification codes.",
    features: [
      "TikTok LIVE, YouTube LIVE & BIGO LIVE",
      "TikTok Monetization & Live Features",
      "Pay-As-You-Go with Zero Monthly Contract",
    ],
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
    description: "Official physical T-Mobile USA SIM with full US (+1) mobile number. Global roaming in 210+ countries, pre-activated for US banking OTPs, Wise, PayPal US, Stripe, and US TikTok Live.",
    features: [
      "Official US (+1) Mobile Number included.",
      "Pre-activated for US Banking OTPs, Wise, PayPal & Stripe.",
      "Global Roaming active in 210+ countries.",
    ],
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
    description: "USA SIM Card (+1) for TikTok Shop, TikTok Live & Monetization. Earn in USD with USA Audience targeting and High RPM content strategy. Best for USA TikTok account setup, dropshipping stores, affiliate marketing, digital products, and faceless USA content. Limited stock available. Contact: 0340-8219725.",
    features: [
      "Target USA Audience for higher RPM & CPM earnings.",
      "USA (+1) TikTok LIVE & Shop pre-activated.",
      "No VPN required — instant plug and play.",
    ],
    isBestSeller: true,
  },
];

function encodeDescriptionWithFeatures(desc: string, features?: string[]): string {
  const cleanDesc = (desc || "").split("|||FEATURES|||")[0].trim();
  if (features && Array.isArray(features) && features.length > 0) {
    const validFeatures = features.map((f) => String(f).trim()).filter(Boolean);
    if (validFeatures.length > 0) {
      return `${cleanDesc}\n|||FEATURES|||\n${JSON.stringify(validFeatures)}`;
    }
  }
  return cleanDesc;
}

function mapPrismaProduct(p: Record<string, unknown>): ProductItem {
  let descriptionStr = String(p.description || "");
  let features: string[] | undefined = undefined;

  if (descriptionStr.includes("|||FEATURES|||")) {
    const parts = descriptionStr.split("|||FEATURES|||");
    descriptionStr = parts[0].trim();
    try {
      features = JSON.parse(parts[1].trim());
    } catch {
      features = parts[1].split("\n").map((s) => s.trim()).filter(Boolean);
    }
  }

  return {
    id: String(p.id || ""),
    name: String(p.name || ""),
    category: String(p.category || ""),
    price: Number(p.price || 0),
    originalPrice: Number(p.originalPrice || 0),
    rating: Number(p.rating || 5.0),
    reviewsCount: Number(p.reviewsCount || 0),
    image: String(p.image || ""),
    description: descriptionStr,
    features: features && features.length > 0 ? features : undefined,
    isBestSeller: Boolean(p.isBestSeller),
  };
}

export async function getStoredProductsAsync(): Promise<ProductItem[]> {
  if (!isDatabaseConfigured) {
    return INITIAL_MOCK_PRODUCTS;
  }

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
  if (!isDatabaseConfigured) {
    return INITIAL_MOCK_PRODUCTS.find((p) => p.id === id) || null;
  }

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
    const cleanSlug = (newProductData.name || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const newId = cleanSlug ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : `product-${Date.now()}`;

    const fullDescription = encodeDescriptionWithFeatures(
      newProductData.description || "",
      newProductData.features
    );

    const created = await prisma.product.create({
      data: {
        id: newId,
        name: String(newProductData.name || "SIM Package"),
        category: String(newProductData.category || "Vodafone UK"),
        price: Number(newProductData.price || 0),
        originalPrice: Number(newProductData.originalPrice || (Number(newProductData.price) * 1.5) || 0),
        rating: Number(newProductData.rating || 5.0),
        reviewsCount: Number(newProductData.reviewsCount || 0),
        image: String(newProductData.image || "/product pictures/Vodafone_img1_202304.jpg"),
        description: fullDescription,
        isBestSeller: Boolean(newProductData.isBestSeller),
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
    const existing = await prisma.product.findUnique({ where: { id } });

    const newDescription =
      updatedFields.description !== undefined || updatedFields.features !== undefined
        ? encodeDescriptionWithFeatures(
            updatedFields.description !== undefined
              ? updatedFields.description
              : existing?.description || "",
            updatedFields.features
          )
        : undefined;

    if (!existing) {
      const fallback = INITIAL_MOCK_PRODUCTS.find((p) => p.id === id);
      const created = await prisma.product.create({
        data: {
          id,
          name: String(updatedFields.name || fallback?.name || "SIM Package"),
          category: String(updatedFields.category || fallback?.category || "Vodafone UK"),
          price: Number(updatedFields.price !== undefined ? updatedFields.price : fallback?.price || 3700),
          originalPrice: Number(updatedFields.originalPrice !== undefined ? updatedFields.originalPrice : fallback?.originalPrice || 6000),
          rating: Number(updatedFields.rating !== undefined ? updatedFields.rating : fallback?.rating || 5.0),
          reviewsCount: Number(updatedFields.reviewsCount !== undefined ? updatedFields.reviewsCount : fallback?.reviewsCount || 100),
          image: String(updatedFields.image || fallback?.image || "/product pictures/Vodafone_img1_202304.jpg"),
          description: newDescription !== undefined ? newDescription : String(fallback?.description || ""),
          isBestSeller: Boolean(updatedFields.isBestSeller !== undefined ? updatedFields.isBestSeller : fallback?.isBestSeller || false),
        },
      });
      return mapPrismaProduct(created);
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(updatedFields.name !== undefined && { name: String(updatedFields.name) }),
        ...(updatedFields.category !== undefined && { category: String(updatedFields.category) }),
        ...(updatedFields.price !== undefined && { price: Number(updatedFields.price) }),
        ...(updatedFields.originalPrice !== undefined && { originalPrice: Number(updatedFields.originalPrice) }),
        ...(updatedFields.rating !== undefined && { rating: Number(updatedFields.rating) }),
        ...(updatedFields.reviewsCount !== undefined && { reviewsCount: Number(updatedFields.reviewsCount) }),
        ...(updatedFields.image !== undefined && { image: String(updatedFields.image) }),
        ...(newDescription !== undefined && { description: newDescription }),
        ...(updatedFields.isBestSeller !== undefined && { isBestSeller: Boolean(updatedFields.isBestSeller) }),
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
