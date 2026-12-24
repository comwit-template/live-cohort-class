import type { MetadataRoute } from "next";
import { siteInfo } from "@/lib/site-info";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteInfo.name,
    short_name: siteInfo.name,
    description: siteInfo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#dfe1e2",
    theme_color: "#dfe1e2",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
