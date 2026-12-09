import type { Metadata } from "next";
import { DaftarForm } from "@/components/auth/daftar-form";

export const metadata: Metadata = { title: "Daftar akun anggota" };

export default function Page() {
  return <DaftarForm />;
}
