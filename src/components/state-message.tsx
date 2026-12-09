export function StateMessage({ kind, children }: { kind: "empty" | "error"; children: string }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className="rounded-[22px] border border-dashed border-line bg-surface/60 px-5 py-8 text-muted"
    >
      {children}
    </p>
  );
}

export function LoadingBlock({ className = "h-32" }: { className?: string }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Memuat data</span>
      <div aria-hidden="true" className={`rounded-[22px] bg-line/50 motion-safe:animate-pulse ${className}`} />
    </div>
  );
}
