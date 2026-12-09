"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOGO_URL } from "@/config/site";
import { useAdminGuard } from "@/hooks/use-admin-guard";
import { useCollection } from "@/hooks/use-collection";
import { keluarAkun } from "@/lib/auth";
import type { Pesan } from "@/lib/types";
import { Icon, type IconName } from "@/components/icons";
import { AkunPanel } from "./panels/akun-panel";
import { BeritaPanel } from "./panels/berita-panel";
import { DokumenPanel } from "./panels/dokumen-panel";
import { ObrolanPanel } from "./panels/obrolan-panel";
import { AnggotaPanel } from "./panels/anggota-panel";
import { DokumentasiPanel } from "./panels/dokumentasi-panel";
import { PengaturanPanel } from "./panels/pengaturan-panel";
import { PesanPanel } from "./panels/pesan-panel";
import { ProkerPanel } from "./panels/proker-panel";
import { VisiMisiPanel } from "./panels/visi-misi-panel";
import { TOMBOL_KEDUA, TOMBOL_UTAMA } from "./ui";

type Tab = "pesan" | "berita" | "anggota" | "proker" | "dokumentasi" | "dokumen" | "obrolan" | "akun" | "pengaturan" | "visi-misi";

const TABS: { id: Tab; label: string; ikon: IconName }[] = [
  { id: "pesan", label: "Pesan anonim", ikon: "pesan" },
  { id: "berita", label: "Berita", ikon: "berita" },
  { id: "anggota", label: "Anggota", ikon: "profil" },
  { id: "proker", label: "Program kerja", ikon: "proker" },
  { id: "dokumentasi", label: "Dokumentasi", ikon: "dokumentasi" },
  { id: "dokumen", label: "Dokumen", ikon: "proker" },
  { id: "obrolan", label: "Obrolan", ikon: "pesan" },
  { id: "akun", label: "Akun anggota", ikon: "berita" },
  { id: "pengaturan", label: "Pengaturan", ikon: "pengaturan" },
  { id: "visi-misi", label: "Visi & Misi", ikon: "dokumentasi" },
];

export function AdminDashboard() {
  const { status, uid, email } = useAdminGuard();

  if (status === "memeriksa") {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <div className="text-center" role="status" aria-live="polite">
          <span className="mx-auto block size-10 animate-spin rounded-full border-2 border-line border-t-osis" />
          <p className="mt-4 text-sm font-medium text-muted">Memeriksa akses admin...</p>
        </div>
      </div>
    );
  }

  if (status === "gagal") {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <div className="max-w-md rounded-[28px] border border-line bg-surface p-6 text-center shadow-soft">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Gagal memeriksa akses</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Firestore tidak bisa dihubungi. Cek koneksi dan aturan Firestore, lalu muat ulang.
          </p>
          <button type="button" onClick={() => location.reload()} className={`${TOMBOL_UTAMA} mt-5`}>
            Muat ulang
          </button>
        </div>
      </div>
    );
  }

  if (status === "ditolak") {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <div className="max-w-md rounded-[28px] border border-line bg-surface p-6 text-center shadow-soft">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Akses ditolak</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Akun ini tidak punya akses admin. Kamu tetap masuk sebagai anggota dan bisa membuka
            profil, atau memakai akun lain lewat halaman masuk.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/profil" className={TOMBOL_UTAMA}>
              Ke profil
            </Link>
            <Link href="/masuk" className={TOMBOL_KEDUA}>
              Pakai akun lain
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell uid={uid} email={email} />;
}

function AdminShell({ uid, email }: { uid: string; email: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("pesan");
  const [menuBuka, setMenuBuka] = useState(false);
  const pesan = useCollection<Pesan>("pesan", "createdAt");
  const belumDibaca = pesan.data.filter((item) => !item.dibaca).length;
  const judul = TABS.find((item) => item.id === tab)?.label ?? "Dashboard";

  async function keluar() {
    try {
      await keluarAkun();
    } finally {
      router.replace("/masuk");
    }
  }

  function pilihTab(id: Tab) {
    setTab(id);
    setMenuBuka(false);
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] gap-5 px-3 py-3 sm:px-4 sm:py-4 lg:gap-6 lg:px-6 lg:py-6">
      <aside className="glass sticky top-6 hidden h-[calc(100dvh-3rem)] w-64 shrink-0 flex-col rounded-[28px] p-3 lg:flex">
        <Link href="/" className="flex min-h-12 items-center gap-2.5 rounded-2xl px-2 transition-colors hover:bg-surface/60">
          <span className="grid size-10 place-items-center rounded-2xl border border-line bg-surface p-1">
            <Image src={LOGO_URL} alt="" width={96} height={96} className="size-8 object-contain" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold">OSIS &amp; MPK</span>
            <span className="block text-xs text-muted">Admin panel</span>
          </span>
        </Link>

        <nav aria-label="Menu dashboard" className="mt-4 min-h-0 flex-1 overflow-y-auto pr-0.5">
          <ul className="space-y-1">
            {TABS.map(({ id, label, ikon }) => {
              const aktif = tab === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => pilihTab(id)}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3 text-sm transition-colors duration-300 ${
                      aktif
                        ? "bg-ink font-semibold text-paper shadow-sm"
                        : "font-medium text-muted hover:bg-surface/70 hover:text-ink"
                    }`}
                  >
                    <Icon name={ikon} className="size-5 shrink-0" />
                    <span className="flex-1 text-left">{label}</span>
                    {id === "pesan" && belumDibaca > 0 && (
                      <span className="grid min-w-5 place-items-center rounded-full bg-osis px-1.5 py-0.5 text-[10px] font-bold text-on-osis">
                        {belumDibaca}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-4 shrink-0 border-t border-line/70 pt-3">
          <p className="truncate px-3 text-xs text-muted">{email}</p>
          <Link
            href="/profil"
            className="mt-2 flex min-h-10 items-center gap-2 rounded-2xl px-3 text-sm font-medium text-muted transition-colors hover:bg-surface/70 hover:text-ink"
          >
            <Icon name="profil" className="size-4" />
            Profil publik
          </Link>
          <Link
            href="/"
            className="flex min-h-10 items-center gap-2 rounded-2xl px-3 text-sm font-medium text-muted transition-colors hover:bg-surface/70 hover:text-ink"
          >
            <Icon name="beranda" className="size-4" />
            Lihat situs
          </Link>
          <button
            type="button"
            onClick={keluar}
            className="flex min-h-10 w-full items-center gap-2 rounded-2xl px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            <Icon name="keluar" className="size-4" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="glass sticky top-2 z-30 flex items-center gap-2 rounded-[24px] px-2.5 py-2 sm:top-4">
          <button
            type="button"
            onClick={() => setMenuBuka(true)}
            className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-ink lg:hidden"
            aria-label="Buka menu dashboard"
          >
            <Icon name="menu" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Dashboard</p>
            <p className="truncate text-sm font-bold">{judul}</p>
          </div>

          <span className="hidden max-w-[16rem] truncate text-sm text-muted md:block">{email}</span>
          <button
            type="button"
            onClick={keluar}
            className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400 lg:hidden"
            aria-label="Keluar"
          >
            <Icon name="keluar" />
          </button>
        </header>

        <main className="mt-4 pb-10">
          {tab === "pesan" && <PesanPanel />}
          {tab === "berita" && <BeritaPanel />}
          {tab === "anggota" && <AnggotaPanel />}
          {tab === "proker" && <ProkerPanel />}
          {tab === "dokumentasi" && <DokumentasiPanel />}
          {tab === "dokumen" && <DokumenPanel />}
          {tab === "obrolan" && <ObrolanPanel />}
          {tab === "akun" && <AkunPanel />}
          {tab === "pengaturan" && <PengaturanPanel uid={uid} />}
          {tab === "visi-misi" && <VisiMisiPanel />}
        </main>
      </div>

      <div className={`fixed inset-0 z-50 lg:hidden ${menuBuka ? "" : "pointer-events-none"}`} aria-hidden={!menuBuka}>
        <button
          type="button"
          aria-label="Tutup menu"
          tabIndex={menuBuka ? 0 : -1}
          onClick={() => setMenuBuka(false)}
          className="absolute inset-0 bg-ink/45 backdrop-blur-sm transition-opacity duration-[360ms]"
          style={{ opacity: menuBuka ? 1 : 0 }}
        />
        <aside
          aria-label="Menu dashboard seluler"
          className="absolute inset-y-0 left-0 flex w-[86vw] max-w-[19rem] flex-col rounded-r-[28px] border-r border-line/60 bg-surface/85 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] shadow-[inset_1px_0_0_rgb(255_255_255/0.22),0_18px_50px_rgb(0_0_0/0.28)] backdrop-blur-2xl backdrop-saturate-[1.8]"
          style={{
            transform: menuBuka ? "translateX(0)" : "translateX(-105%)",
            visibility: menuBuka ? "visible" : "hidden",
            transition: `transform 360ms cubic-bezier(0.32, 0.72, 0, 1), visibility 0s ${menuBuka ? 0 : 360}ms`,
            willChange: "transform",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              onClick={() => setMenuBuka(false)}
              className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-2 transition-colors hover:bg-surface/60"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-surface p-1">
                <Image src={LOGO_URL} alt="" width={96} height={96} className="size-9 object-contain" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-bold">OSIS &amp; MPK</span>
                <span className="block truncate text-xs text-muted">Admin panel</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuBuka(false)}
              tabIndex={menuBuka ? 0 : -1}
              className="grid size-10 shrink-0 place-items-center rounded-2xl border border-line bg-paper text-muted transition-colors duration-300 hover:text-ink"
              aria-label="Tutup menu"
            >
              <Icon name="tutup" />
            </button>
          </div>

          <nav aria-label="Menu dashboard seluler" className="mt-4 min-h-0 flex-1 overflow-y-auto pr-0.5">
            <ul className="space-y-1">
              {TABS.map(({ id, label, ikon }) => {
                const aktif = tab === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => pilihTab(id)}
                      aria-current={aktif ? "page" : undefined}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3 text-sm transition-colors duration-300 ${
                        aktif
                          ? "bg-ink font-semibold text-paper shadow-sm"
                          : "font-medium text-muted hover:bg-surface/70 hover:text-ink"
                      }`}
                    >
                      <Icon name={ikon} className="size-5 shrink-0" />
                      <span className="flex-1 text-left">{label}</span>
                      {id === "pesan" && belumDibaca > 0 && (
                        <span className="grid min-w-5 place-items-center rounded-full bg-osis px-1.5 py-0.5 text-[10px] font-bold text-on-osis">
                          {belumDibaca}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-4 shrink-0 border-t border-line/70 pt-3">
            <p className="truncate px-3 text-xs text-muted">{email}</p>
            <Link
              href="/profil"
              onClick={() => setMenuBuka(false)}
              className="mt-2 flex min-h-10 items-center gap-2 rounded-2xl px-3 text-sm font-medium text-muted transition-colors hover:bg-surface/70 hover:text-ink"
            >
              <Icon name="profil" className="size-4" />
              Profil publik
            </Link>
            <Link
              href="/"
              onClick={() => setMenuBuka(false)}
              className="flex min-h-10 items-center gap-2 rounded-2xl px-3 text-sm font-medium text-muted transition-colors hover:bg-surface/70 hover:text-ink"
            >
              <Icon name="beranda" className="size-4" />
              Lihat situs
            </Link>
            <button
              type="button"
              onClick={keluar}
              className="flex min-h-10 w-full items-center gap-2 rounded-2xl px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
            >
              <Icon name="keluar" className="size-4" />
              Keluar
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
