import type { Metadata } from "next";
import { MasukForm } from "@/components/auth/masuk-form";

export const metadata: Metadata = { title: "Masuk" };

export default function Page() {
  return <MasukForm />;
}
