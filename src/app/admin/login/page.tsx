import { redirect } from "next/navigation";

export default function AdminLoginPage() {
  // Login sekarang satu pintu; tujuan setelah masuk ditentukan dari peran akun.
  redirect("/masuk");
}
