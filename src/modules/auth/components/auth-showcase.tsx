import { BookOpenText, Cpu, Flame } from "lucide-react";

const changes = [
  { kind: "+", label: "Sistema de combate por turnos", tag: "combate" },
  { kind: "~", label: "Menu de cartas redesenhado", tag: "ui" },
  { kind: "+", label: "Trilha sonora da primeira fase", tag: "áudio" },
];

const stats = [
  { icon: BookOpenText, value: "24", label: "devlogs" },
  { icon: Flame, value: "7", label: "dias seguidos" },
  { icon: Cpu, value: "18 mil", label: "tokens" },
];

/** Lado esquerdo do login/cadastro: mostra o que o app faz, com uma nota de atualização de exemplo. */
export function AuthShowcase() {
  return (
    <div className="relative flex h-full flex-col justify-center gap-10 px-10 pb-12 pt-28 xl:px-16">
      <div className="max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-lime-400">Diário de desenvolvimento</p>
        <p className="mt-4 text-balance font-pixel text-[2.75rem] font-semibold leading-[1.08] text-zinc-50 xl:text-[3.25rem]">
          Cada sessão de dev vira uma <span className="text-lime-400">nota de atualização</span>.
        </p>
        <p className="mt-4 max-w-sm text-base leading-7 text-zinc-400">
          Registre o que mudou no seu jogo, converse com um assistente sobre mecânicas e acompanhe seu ritmo.
        </p>
      </div>

      <div aria-hidden="true" className="relative max-w-md">
        <div className="game-surface rounded-xl border border-zinc-800 bg-zinc-950/90 p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="rounded-md border border-lime-400/25 bg-lime-400/10 px-2 py-0.5 font-mono text-xs font-semibold text-lime-300">v0.4.2</span>
            <span className="font-mono text-xs text-zinc-500">19 nov · Sessão 12</span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {changes.map((change) => (
              <li key={change.label} className="flex items-center gap-3 text-sm">
                <span className={change.kind === "+" ? "flex size-5 shrink-0 items-center justify-center rounded bg-lime-400/15 font-mono text-xs font-bold text-lime-300" : "flex size-5 shrink-0 items-center justify-center rounded bg-amber-400/15 font-mono text-xs font-bold text-amber-300"}>{change.kind}</span>
                <span className="min-w-0 flex-1 truncate text-zinc-200">{change.label}</span>
                <span className="font-mono text-[11px] text-zinc-500">{change.tag}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-zinc-800 pt-4">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-lime-400" />
                <div className="leading-tight"><p className="font-mono text-sm font-semibold text-zinc-100">{value}</p><p className="text-[11px] text-zinc-500">{label}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="game-surface relative -mt-3 ml-auto mr-[-1rem] max-w-[17rem] rounded-xl rounded-br-sm border border-lime-400/20 bg-zinc-900/95 px-4 py-3 text-sm leading-6 text-zinc-300 backdrop-blur xl:mr-[-2.5rem]">
          <p className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime-400"><Cpu className="size-3.5" />Assistente</p>
          Que tal um combo quando o jogador acerta três ataques seguidos?
        </div>
      </div>
    </div>
  );
}
