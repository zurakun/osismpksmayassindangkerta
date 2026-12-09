import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { LOGO_URL, siteConfig } from "@/config/site";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

const DESKRIPSI =
  "Situs resmi OSIS & MPK SMA YAS Sindangkerta. Sampaikan aspirasi secara anonim, lihat struktur pengurus dan visi misi, lalu pantau program kerja, berita, dan dokumentasi kegiatan terbaru.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "OSIS & MPK SMA YAS Sindangkerta",
    template: "%s | OSIS & MPK SMA YAS Sindangkerta",
  },
  description: DESKRIPSI,
  keywords: ["OSIS", "MPK", "SMA YAS Sindangkerta", "aspirasi siswa", "berita sekolah"],
  authors: [{ name: "OSIS & MPK SMA YAS Sindangkerta" }],
  icons: { icon: LOGO_URL },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "OSIS & MPK SMA YAS Sindangkerta",
    title: "OSIS & MPK SMA YAS Sindangkerta",
    description: DESKRIPSI,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OSIS & MPK SMA YAS Sindangkerta",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OSIS & MPK SMA YAS Sindangkerta",
    description: DESKRIPSI,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning data-scroll-behavior="smooth" className={figtree.variable}>
      <body className="min-h-dvh overflow-x-clip">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
