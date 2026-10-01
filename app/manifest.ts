import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vodafone Pakistan Admin & Store Hub",
    short_name: "Vodafone Admin",
    description: "Official UK & USA SIMs Pakistan Admin and Store Console",
    start_url: "/admin",
    display: "standalone",
    background_color: "#0B0F17",
    theme_color: "#E60000",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
