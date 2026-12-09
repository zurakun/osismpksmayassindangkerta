import type { Organisasi } from "@/lib/types";

export function OrgTag({ jenis }: { jenis: Organisasi }) {
  const osis = jenis === "OSIS";

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${osis ? "text-osis" : "text-mpk"}`}>
      <span aria-hidden="true" className={`size-2.5 rounded-full ${osis ? "bg-osis" : "bg-mpk"}`} />
      {jenis}
    </span>
  );
}
