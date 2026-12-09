import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = "OSIS & MPK SMA YAS Sindangkerta";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function namaHost(): string {
  try {
    return new URL(siteConfig.url).hostname;
  } catch {
    return "SMA YAS Sindangkerta";
  }
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px",
          backgroundColor: "#10151f",
          color: "#eef1f6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "30px" }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#7ba3ff",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "999px",
                backgroundColor: "#7ba3ff",
                display: "flex",
              }}
            />
            OSIS
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#ffc247",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "999px",
                backgroundColor: "#ffc247",
                display: "flex",
              }}
            />
            MPK
          </span>
          <span style={{ color: "#a3adbf", fontWeight: 500 }}>SMA YAS Sindangkerta</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: "86px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            <span>Ada aspirasi? Sampaikan ke&nbsp;</span>
            <span style={{ color: "#7ba3ff" }}>OSIS</span>
            <span>&nbsp;&amp;&nbsp;</span>
            <span style={{ color: "#ffc247" }}>MPK</span>
            <span>.</span>
          </div>
          <div style={{ display: "flex", fontSize: "32px", lineHeight: 1.35, color: "#a3adbf", maxWidth: "920px" }}>
            Tulis pesan tanpa nama, lihat program kerja yang sedang berjalan, dan ikuti dokumentasi kegiatan.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "24px",
            color: "#a3adbf",
          }}
        >
          <span>Situs resmi OSIS &amp; MPK</span>
          <span>{namaHost()}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
