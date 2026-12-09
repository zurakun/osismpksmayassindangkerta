"use client";

import { useState } from "react";
import { deleteDoc, doc } from "firebase/firestore";
import { useCollection } from "@/hooks/use-collection";
import { formatTanggal } from "@/lib/format";
import { getDb } from "@/lib/firebase";
import type { Obrolan } from "@/lib/types";
import { ConfirmDialog, EmptyState, Panel } from "../ui";

export function ObrolanPanel() {
  const { status, data } = useCollection<Obrolan>("obrolan", "createdAt");
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "obrolan", hapusId));
    } catch (err) {
      console.error("Gagal menghapus pesan obrolan:", err);
    } finally {
      setSedangHapus(false);
      setHapusId(null);
    }
  }

  return (
    <Panel
      title="Ruang obrolan"
      note="Pesan terbaru dari ruang obrolan publik. Hapus pesan yang melanggar atau tidak pantas."
    >
      {status === "loading" && <EmptyState>Memuat pesan obrolan...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat obrolan. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && data.length === 0 && <EmptyState>Belum ada pesan di ruang obrolan.</EmptyState>}

      {status === "ready" && data.length > 0 && (
        <ul className="space-y-3">
          {data.map((pesan) => (
            <li key={pesan.id} className="rounded-[22px] border border-line/80 bg-paper/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
                  <span>{pesan.namaTampil?.trim() || `@${pesan.username}`}</span>
                  {pesan.authorVerified && (
                    <span
                      title="Anggota terverifikasi"
                      className="grid size-4 shrink-0 place-items-center rounded-full bg-osis text-[10px] font-bold text-on-osis"
                    >
                      ✓
                    </span>
                  )}
                  <span className="ml-1 rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">
                    {pesan.anggota ? pesan.roleLabel || "Anggota" : pesan.authorUid ? "Siswa" : "Tamu"}
                  </span>
                  <span className="ml-1 text-xs font-medium text-muted">@{pesan.username}</span>
                </p>
                <p className="text-xs text-muted">{formatTanggal(pesan.createdAt)}</p>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">{pesan.isi}</p>
              <div className="mt-2 flex flex-wrap items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setHapusId(pesan.id)}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  Hapus pesan
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(hapusId)}
        judul="Hapus pesan ini?"
        pesan="Pesan akan hilang permanen dari ruang obrolan publik."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
