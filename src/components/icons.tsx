const PATHS = {
  beranda: (
    <>
      <path d="M3.5 10.8 12 3.8l8.5 7" />
      <path d="M5.8 9.5V20h12.4V9.5" />
      <path d="M9.8 20v-5.2h4.4V20" />
    </>
  ),
  berita: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 8.5h8M8 12h8M8 15.5h4.5" />
    </>
  ),
  proker: (
    <>
      <rect x="5" y="4.5" width="14" height="16" rx="3" />
      <path d="M9 4.5V3.4c0-.5.4-.9.9-.9h4.2c.5 0 .9.4.9.9v1.1" />
      <path d="m8.5 12.5 2.3 2.2 4.7-5" />
    </>
  ),
  dokumentasi: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.4" cy="9.2" r="1.4" />
      <path d="m4.2 17.2 5-5 4.2 4.2 2.7-2.7 3.7 3.7" />
    </>
  ),
  pesan: (
    <>
      <path d="M20.5 11.6a8.3 8.3 0 0 1-8.3 8.3H8l-4.5 2 1.4-4.7a8.4 8.4 0 1 1 15.6-5.6Z" />
      <path d="M8.2 11.6h.01M12 11.6h.01M15.8 11.6h.01" />
    </>
  ),
  profil: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20.2c.7-3.7 3.6-5.8 7.2-5.8s6.5 2.1 7.2 5.8" />
    </>
  ),
  tutup: <path d="m6.2 6.2 11.6 11.6M17.8 6.2 6.2 17.8" />,
  kiri: <path d="m14.2 6.2-5.8 5.8 5.8 5.8" />,
  kanan: <path d="m9.8 6.2 5.8 5.8-5.8 5.8" />,
  matahari: (
    <>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
    </>
  ),
  bulan: <path d="M20.2 14.3A8.6 8.6 0 0 1 9.7 3.8a8.6 8.6 0 1 0 10.5 10.5Z" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.7" />
      <path d="M17.2 6.8h.01" />
    </>
  ),
  tiktok: (
    <>
      <path d="M14 4v9.4a4.4 4.4 0 1 1-4.4-4.4" />
      <path d="M14 4c.3 2.2 1.8 3.7 4 4" />
    </>
  ),
  pengaturan: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 14.4a1.7 1.7 0 0 0 .3 1.9l.1.1-2.1 3.6-.2-.1a1.7 1.7 0 0 0-1.8.2 1.7 1.7 0 0 0-.8 1.5v.2h-4.2v-.2a1.7 1.7 0 0 0-2.6-1.5l-.2.1-2.1-3.6.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.3-1H4.7V8.4h.2a1.7 1.7 0 0 0 1.3-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.1-3.6.2.1a1.7 1.7 0 0 0 1.8-.2 1.7 1.7 0 0 0 .8-1.5v-.2h4.2v.2a1.7 1.7 0 0 0 2.6 1.5l.2-.1 2.1 3.6-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.3 1h.2v4.2h-.2a1.7 1.7 0 0 0-1.3 1Z" />
    </>
  ),
  keluar: (
    <>
      <path d="M9.5 20.5H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h3.5" />
      <path d="m15.5 16.5 4.5-4.5-4.5-4.5" />
      <path d="M20 12H9.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  tambah: <path d="M12 5v14M5 12h14" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className = "size-5",
  strokeWidth = 1.8,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
