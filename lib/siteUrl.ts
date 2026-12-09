export function getSiteUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://uk-sims.pk";
  return rawUrl.trim().replace(/\/+$/, "");
}
