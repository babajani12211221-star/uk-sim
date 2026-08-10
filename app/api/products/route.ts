import { NextResponse } from "next/server";
import { getStoredProductsAsync, addProductAsync } from "../../../lib/productsStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const products = await getStoredProductsAsync();
  return NextResponse.json(
    { success: true, products },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, price, originalPrice, rating, reviewsCount, image, description, isBestSeller } = body;

    if (!name || !price) {
      return NextResponse.json(
        { success: false, message: "Product Name and Price are required." },
        { status: 400 }
      );
    }

    const createdProduct = await addProductAsync({
      name,
      category: category || "Vodafone UK",
      price: Number(price),
      originalPrice: Number(originalPrice || price * 1.5),
      rating: Number(rating || 5.0),
      reviewsCount: Number(reviewsCount || 10),
      image: image || "/product pictures/Vodafone_img1_202304.jpg",
      description: description || "Official SIM Card Package",
      isBestSeller: Boolean(isBestSeller),
    });

    return NextResponse.json(
      { success: true, product: createdProduct },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to create product." },
      { status: 500 }
    );
  }
}
