"use client";

import { useMemo, useState } from "react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { formatTanggal } from "@/lib/format";
import type { Pesan } from "@/lib/types";
import { ConfirmDialog, EmptyState, Panel, TOMBOL_HAPUS } from "../ui";

export function PesanPanel() {
  const { status, data } = useCollection<Pesan>("pesan", "createdAt");
  const [filter, setFilter] = useState<"semua" | "belum">("semua");
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const belumDibaca = data.filter((p) => !p.dibaca).length;
  const tampil = useMemo(
    () => (filter === "belum" ? data.filter((p) => !p.dibaca) : data),
    [data, filter],
  );

  async function tandaiDibaca(id: string) {
    try {
      await updateDoc(doc(getDb(), "pesan", id), { dibaca: true });
    } catch (error) {
      console.error("Gagal menandai pesan:", error);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "pesan", hapusId));
      setHapusId(null);
    } catch (error) {
      console.error("Gagal menghapus pesan:", error);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Pesan anonim"
      note={
        status === "ready"
          ? `${data.length} pesan masuk, ${belumDibaca} belum dibaca.`
          : "Pesan yang dikirim tanpa nama akan muncul di sini secara langsung."
      }
      action={
        <div className="flex rounded-full border border-line bg-paper p-1">
          {(
            [
              { nilai: "semua", label: "Semua" },
              { nilai: "belum", label: `Belum dibaca${belumDibaca ? ` (${belumDibaca})` : ""}` },
            ] as const
          ).map(({ nilai, label }) => (
            <button
              key={nilai}
              type="button"
              aria-pressed={filter === nilai}
              onClick={() => setFilter(nilai)}
              className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors duration-300 ${
                filter === nilai ? "bg-ink text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      {status === "loading" && <EmptyState>Memuat pesan...</EmptyState>}
      {status === "error" && (
        <EmptyState>Gagal memuat pesan. Cek Firestore Rules atau koneksi, lalu muat ulang.</EmptyState>
      )}
      {status === "ready" && tampil.length === 0 && (
        <EmptyState>{filter === "belum" ? "Semua pesan sudah dibaca." : "Belum ada pesan masuk."}</EmptyState>
      )}

      {status === "ready" && tampil.length > 0 && (
        <ul className="space-y-3">
          {tampil.map((pesan) => (
            <li
              key={pesan.id}
              className={`rounded-[22px] border p-4 transition-colors duration-300 ${
                pesan.dibaca ? "border-line/80 bg-surface" : "border-osis/30 bg-osis/5"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted">{formatTanggal(pesan.createdAt)}</span>
                {!pesan.dibaca && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-osis">
                    <span aria-hidden="true" className="size-2 rounded-full bg-osis" />
                    Belum dibaca
                  </span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{pesan.isi}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1">
                {!pesan.dibaca && (
                  <button
                    type="button"
                    onClick={() => tandaiDibaca(pesan.id)}
                    className="min-h-10 rounded-xl px-3 text-sm font-semibold text-osis transition-colors hover:bg-osis/10"
                  >
                    Tandai dibaca
                  </button>
                )}
                <button type="button" onClick={() => setHapusId(pesan.id)} className={TOMBOL_HAPUS}>
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(hapusId)}
        judul="Hapus pesan ini?"
        pesan="Pesan akan hilang permanen dari Firestore."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
