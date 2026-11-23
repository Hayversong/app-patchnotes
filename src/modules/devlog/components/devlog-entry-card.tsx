"use client";

import { ChevronDown, Trash2 } from "lucide-react";
import { useState } from "react";

import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getApiErrorMessage } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { formatPatch } from "@/modules/devlog/lib/daily-report";
import type { DevlogEntry } from "@/modules/devlog/types/devlog.types";

// Acima disto a entrada aparece recolhida na lista, com um botão para abrir.
const LONG_ENTRY = 600;
const isLong = (content: string) => content.length > LONG_ENTRY || content.split("\n").length > 10;

export function DevlogEntryCard({ entry, patch, onDelete }: {
  entry: DevlogEntry;
  patch: number | null;
  /** Apaga no servidor; rejeita com o erro da API. */
  onDelete: (entry: DevlogEntry) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const long = isLong(entry.content);
  const expanded = !long || open;
  const label = patch === null ? `a entrada "${entry.title}"` : `o ${formatPatch(patch)}`;

  const confirmDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await onDelete(entry);
    } catch (reason) {
      setError(getApiErrorMessage(reason, "Não foi possível apagar a entrada. Tente novamente."));
      setDeleting(false);
    }
  };

  return (
    <Card className={cn(confirming && "border-red-400/40")} aria-busy={deleting}><CardContent>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {patch !== null && <p className="mb-1 font-pixel text-sm tracking-wider text-lime-400">{formatPatch(patch)}</p>}
          <h2 className="break-words text-lg font-semibold">{entry.title}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <time dateTime={entry.createdAt} className="font-mono text-xs text-zinc-500">{new Date(entry.createdAt).toLocaleString("pt-BR")}</time>
          <Button type="button" variant="ghost" size="icon-xs" aria-label={`Apagar entrada ${entry.title}`} aria-expanded={confirming} disabled={deleting} onClick={() => { setConfirming(true); setError(null); }} className="-my-1.5 text-zinc-500 hover:bg-red-400/10 hover:text-red-300">
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
      <div id={`entry-${entry.id}`} className={cn("relative mt-3 text-sm leading-6 text-zinc-400", !expanded && "max-h-60 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]")}><Markdown content={entry.content} /></div>
      {long && <button type="button" aria-expanded={expanded} aria-controls={`entry-${entry.id}`} onClick={() => setOpen((value) => !value)} className="mt-2 inline-flex items-center gap-1 rounded-sm font-mono text-xs text-lime-400 hover:text-lime-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400">{expanded ? "Mostrar menos" : "Ler entrada completa"}<ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform", expanded && "rotate-180")} /></button>}
      {entry.tags.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{entry.tags.map((tag, index) => <Badge key={tag + index} variant="secondary">{tag}</Badge>)}</div>}
      {confirming && <div role="group" aria-label="Confirmar exclusão" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-400/30 bg-red-400/[0.06] px-3 py-2.5">
        <p className="text-sm text-red-200">Apagar {label}? Isso não pode ser desfeito.</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={deleting} onClick={() => setConfirming(false)} autoFocus>Cancelar</Button>
          <Button type="button" variant="destructive" size="sm" loading={deleting} loadingText="Apagando..." onClick={() => void confirmDelete()}>Apagar</Button>
        </div>
        {error && <p role="alert" className="w-full text-sm text-red-300">{error}</p>}
      </div>}
    </CardContent></Card>
  );
}
