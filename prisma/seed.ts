import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultProducts = [
  {
    id: "vodafone-uk-official",
    name: "Official Vodafone UK Pay-As-You-Go SIM Card",
    category: "Vodafone UK",
    price: 3700,
    originalPrice: 6000,
    rating: 5.0,
    reviewsCount: 8500,
    image: "/product pictures/Vodafone_img1_202304.jpg",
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
  {
    id: "giffgaff-uk-sim",
    name: "Giffgaff UK SIM Card in Pakistan",
    category: "Giffgaff UK",
    price: 2000,
    originalPrice: 3500,
    rating: 4.8,
    reviewsCount: 95,
    image: "/product pictures/vodafone-sim.png",
    description: "Official Giffgaff UK SIM Card delivered across Pakistan. Ideal for TikTok Live, UK banking OTPs, and PayPal verification.",
    isBestSeller: true,
  },
  {
    id: "ee-uk-sim",
    name: "EE UK Pay-As-You-Go SIM Card in Pakistan",
    category: "EE UK",
    price: 4000,
    originalPrice: 7000,
    rating: 4.9,
    reviewsCount: 127,
    image: "/ee/ee-sim-card.svg",
    description: "Official EE UK SIM on the UK's fastest 5G-ready network. Perfect for UK banking OTPs, TikTok Live, PayPal verification, and international roaming without contracts.",
    isBestSeller: false,
  },
  {
    id: "lebara-uk-sim",
    name: "Lebara UK Pay-As-You-Go SIM Card in Pakistan",
    category: "Lebara UK",
    price: 2500,
    originalPrice: 4500,
    rating: 4.7,
    reviewsCount: 88,
    image: "/lebara/lebara-sim-card.svg",
    description: "Official Lebara UK SIM with affordable international calling rates. Ideal for UK banking OTPs, PayPal, Wise, and TikTok Live in Pakistan.",
    isBestSeller: false,
  },
];

const defaultBlogPosts = [
  {
    id: "post-1",
    slug: "how-to-start-tiktok-live-in-pakistan-with-uk-sim",
    title: "How to Enable & Monetize TikTok Live Streaming in Pakistan (Complete 2026 Guide)",
    category: "TikTok Live",
    excerpt: "Learn how to unlock TikTok Live streaming, UK creator rewards, and live gifting in Pakistan using an official pre-activated Vodafone UK physical SIM card.",
    content: "## 1. Overview: Understanding TikTok Live Restrictions in Pakistan\n\nTikTok Live streaming and Creator Rewards Program are region-restricted in Pakistan due to local carrier IP detection and regional compliance policies.",
    coverImage: "/reviews/WhatsApp Image 2026-08-01 at 10.00.17 AM.jpeg",
    author: "Vodafone SIM Desk",
    readTime: "6 min read",
    published: true,
  },
  {
    id: "post-2",
    slug: "how-to-receive-uk-bank-otps-wise-paypal-in-pakistan",
    title: "How to Receive UK Bank OTPs, Wise & PayPal Verification SMS in Pakistan",
    category: "UK Banking",
    excerpt: "A complete guide for freelancers and digital agency owners in Pakistan to receive 3D Secure bank OTPs, Wise SMS codes, and PayPal UK OTPs with zero monthly fee.",
    content: "## 1. The Challenge Facing Pakistani Freelancers & Agencies\n\nWorking with international clients and managing UK businesses requires official UK financial accounts like Wise Business, Monzo, Revolut, Stripe UK, or PayPal UK.",
    coverImage: "/product pictures/Vodafone_img1_202304.jpg",
    author: "Financial Tech Team",
    readTime: "5 min read",
    published: true,
  },
  {
    id: "post-3",
    slug: "t-mobile-usa-sim-roaming-and-verification-guide-2026",
    title: "T-Mobile USA Pay-As-You-Go SIM: US Number & PayPal Verification Guide",
    category: "US Verification",
    excerpt: "Everything you need to know about setting up a physical T-Mobile USA SIM in Pakistan for US banking, Stripe, PayPal USA, and US TikTok accounts.",
    content: "## 1. Why You Need a Real US (+1) Mobile Number in Pakistan\n\nOperating a US LLC, managing an Amazon US FBA business, or receiving payouts through US PayPal requires a genuine US mobile number (+1 country code).",
    coverImage: "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.45 AM.jpeg",
    author: "Global SIM Desk",
    readTime: "7 min read",
    published: true,
  },
];

async function main() {
  console.log("Seeding database...");

  // Clear existing products to ensure clean sync with latest store catalog
  await prisma.product.deleteMany({});

  for (const prod of defaultProducts) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: prod,
      create: prod,
    });
  }

  for (const blog of defaultBlogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: blog.slug },
      update: blog,
      create: blog,
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
