import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const asal = siteConfig.url.replace(/\/$/, "");
  const terakhirDiubah = new Date();

  const rute: { path: string; prioritas: number }[] = [
    { path: "/", prioritas: 1 },
    { path: "/berita", prioritas: 0.9 },
    { path: "/proker", prioritas: 0.9 },
    { path: "/dokumentasi", prioritas: 0.8 },
    { path: "/pesan", prioritas: 0.8 },
    { path: "/profil", prioritas: 0.6 },
    { path: "/syarat", prioritas: 0.4 },
  ];

  return rute.map(({ path, prioritas }) => ({
    url: `${asal}${path}`,
    lastModified: terakhirDiubah,
    changeFrequency: path === "/" ? "weekly" : "daily",
    priority: prioritas,
  }));
}
