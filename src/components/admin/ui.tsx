"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const TOMBOL_UTAMA =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-osis px-4 text-sm font-semibold text-on-osis transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0 disabled:pointer-events-none disabled:opacity-60";

export const TOMBOL_KEDUA =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0 disabled:pointer-events-none disabled:opacity-60";

export const TOMBOL_HAPUS =
  "inline-flex min-h-11 items-center justify-center rounded-2xl px-3 text-sm font-semibold text-red-700 transition-colors duration-300 hover:bg-red-500/10 disabled:opacity-60 dark:text-red-400";

export const INPUT =
  "min-h-11 w-full rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/70 focus:border-osis focus:ring-2 focus:ring-osis/20";

export const AREA =
  "min-h-28 w-full rounded-2xl border border-line bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/70 focus:border-osis focus:ring-2 focus:ring-osis/20";

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span>}
    </label>
  );
}

export function Panel({
  title,
  note,
  action,
  children,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="reveal rounded-[28px] border border-line/80 bg-surface p-4 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">{title}</h2>
          {note && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{note}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[22px] border border-dashed border-line bg-paper/60 px-5 py-10 text-center">
      <p className="text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export function AdminModal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const sebelumnya = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = sebelumnya;
    };
  }, [open, onClose]);

  if (!open) return null;

  // Portal ke body: panel induk punya animasi reveal yang membuat stacking
  // context sendiri, sehingga modal tanpa portal bisa tertutup header dashboard.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-ink/45 backdrop-blur-sm sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="dialog-panel max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border border-line bg-surface p-5 shadow-lift sm:max-w-xl sm:rounded-[28px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">{title}</h2>
            {description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-muted transition-colors duration-300 hover:text-ink"
            aria-label="Tutup dialog"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ×
            </span>
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  judul = "Hapus data ini?",
  pesan = "Tindakan ini tidak bisa dibatalkan.",
  onBatal,
  onKonfirmasi,
  sedangProses = false,
}: {
  open: boolean;
  judul?: string;
  pesan?: string;
  onBatal: () => void;
  onKonfirmasi: () => void;
  sedangProses?: boolean;
}) {
  return (
    <AdminModal open={open} onClose={onBatal} title={judul} description={pesan}>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onBatal} className={TOMBOL_KEDUA}>
          Batal
        </button>
        <button
          type="button"
          onClick={onKonfirmasi}
          disabled={sedangProses}
          className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-red-600 px-4 text-sm font-semibold text-white transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-red-700 disabled:opacity-60"
        >
          {sedangProses ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    </AdminModal>
  );
}

export function Alert({ pesan, tipe = "error" }: { pesan: string; tipe?: "error" | "sukses" }) {
  return (
    <p
      role={tipe === "error" ? "alert" : "status"}
      className={`rounded-2xl border px-3.5 py-2.5 text-sm leading-relaxed ${
        tipe === "error"
          ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      }`}
    >
      {pesan}
    </p>
  );
}
