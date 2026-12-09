import { BottomNav } from "@/components/nav";
import { SiteFooter } from "@/components/site-footer";
import { SosmedPopup } from "@/components/sosmed-popup";
import { SiteHeader } from "@/components/site-header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-2xl focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Lewati ke konten
      </a>
      <SiteHeader />
      <main id="konten">{children}</main>
      <SiteFooter />
      <BottomNav />
      <SosmedPopup />
    </>
  );
}
