export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_srgb,var(--osis)_14%,transparent),transparent_70%)]"
      />
      <div className="relative w-full max-w-md">{children}</div>
    </main>
  );
}
