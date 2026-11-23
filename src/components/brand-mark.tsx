import { cn } from "@/lib/utils";

/**
 * Marca do Patchnotes: um bloco lima com uma nota de atualização dentro
 * (um "+" de mudança nova e três linhas de texto de tamanhos diferentes).
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-7 shrink-0 drop-shadow-[0_0_12px_rgb(163_230_53/0.25)]", className)}>
      <rect width="24" height="24" rx="6" fill="#a3e635" />
      <path d="M7 5.5v5M4.5 8h5" stroke="#0b0e0a" strokeWidth="2" strokeLinecap="round" />
      <rect x="12" y="7" width="8" height="2" rx="1" fill="#0b0e0a" />
      <rect x="4.5" y="12.5" width="15.5" height="2" rx="1" fill="#0b0e0a" opacity="0.85" />
      <rect x="4.5" y="16.5" width="10" height="2" rx="1" fill="#0b0e0a" opacity="0.6" />
    </svg>
  );
}

/** Marca + nome, para cabeçalhos. */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="font-pixel text-xl font-semibold tracking-wide text-zinc-50">patch<span className="text-lime-400">notes</span></span>
    </span>
  );
}
