import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Battery Passport Admin", short_name: "Passport",
    start_url: "/dashboard", display: "standalone",
    background_color: "#f3f6f5", theme_color: "#0b6e5a",
    icons: [192, 512].map((s) => ({ src: `/icons/${s}`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}