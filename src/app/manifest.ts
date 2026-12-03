import type { MetadataRoute } from "next";

// PWA: сайт можно «установить» на телефон как приложение.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Asia Construction Network",
    short_name: "ACN",
    description: "Бригады, техника и материалы для стройки и ремонта",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f3",
    theme_color: "#e8590c",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
