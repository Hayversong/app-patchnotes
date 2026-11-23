"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Download, FileText, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/feedback";
import { getDashboardMetrics } from "@/modules/dashboard/services/dashboard.service";
import { buildDailyReport, dayRange, localDayKey, reportFileName, type ReportEntry } from "@/modules/devlog/lib/daily-report";
import { getDevlogPage } from "@/modules/devlog/services/devlog.service";

const PAGE = 100;
const MAX_PAGES = 50;

/** Busca as entradas do dia indo de página em página (mais novas primeiro) até passar do começo do dia. */
async function fetchDay(day: string): Promise<ReportEntry[]> {
  const { start, end } = dayRange(day);
  const [metrics, items] = await Promise.all([getDashboardMetrics(), (async () => {
    const found: { entryIndex: number; entry: ReportEntry["entry"] }[] = [];
    let cursor: string | undefined;
    let seen = 0;
    for (let page = 0; page < MAX_PAGES; page++) {
      const data = await getDevlogPage({ limit: PAGE, cursor });
      data.entries.forEach((entry, index) => {
        const created = new Date(entry.createdAt);
        if (created >= start && created < end) found.push({ entryIndex: seen + index, entry });
      });
      seen += data.entries.length;
      const oldest = data.entries.at(-1);
      if (!data.nextCursor || !oldest || new Date(oldest.createdAt) < start) break;
      cursor = data.nextCursor;
    }
    return found;
  })()]);
  // Mesmo número de patch da lista: total de entradas menos a posição (a mais antiga é o #001).
  return items.map(({ entry, entryIndex }) => ({ entry, patch: metrics.totalEntries - entryIndex >= 1 ? metrics.totalEntries - entryIndex : null }));
}

export function DailyReportPanel({ onClose }: { onClose: () => void }) {
  const today = localDayKey(new Date());
  const [day, setDay] = useState(today);
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);
  const report = useQuery({ queryKey: ["devlog", "day-report", day], queryFn: () => fetchDay(day), enabled: /^\d{4}-\d{2}-\d{2}$/.test(day) });
  const markdown = useMemo(() => (report.data ? buildDailyReport(day, report.data) : ""), [day, report.data]);
  const count = report.data?.length ?? 0;

  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: reportFileName(day) });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  };

  return (
    <Card aria-labelledby="daily-report-title">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <CardTitle id="daily-report-title" className="flex items-center gap-2"><FileText aria-hidden="true" className="size-5 text-lime-400" />Relatório do dia</CardTitle>
          <CardDescription>Todas as entradas de um dia num arquivo Markdown, para guardar, mandar para a equipe ou colar nas notas de atualização.</CardDescription>
        </div>
        <Button type="button" variant="ghost" size="icon-xs" aria-label="Fechar relatório" onClick={onClose}><X aria-hidden="true" /></Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1.5 text-sm font-medium">
            <span className="block">Dia</span>
            <input type="date" value={day} max={today} onChange={(event) => { setDay(event.target.value); setCopied(null); }} className="h-11 rounded-lg border border-input bg-input/30 px-3 font-mono text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50" />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={!report.data} onClick={download}><Download aria-hidden="true" />Baixar relatório (.md)</Button>
            <Button type="button" variant="outline" disabled={!report.data} onClick={() => void copy()}>{copied === "ok" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === "ok" ? "Copiado" : "Copiar texto"}</Button>
          </div>
        </div>
        <p role="status" className="text-sm text-zinc-400">
          {report.isFetching ? "Buscando as entradas do dia..." : report.data && (count === 0 ? "Nenhuma entrada neste dia. O relatório sai só com o resumo." : <><span className="font-mono text-foreground">{count}</span> {count === 1 ? "entrada" : "entradas"} neste dia.</>)}
          {copied === "error" && " Não foi possível copiar; use o botão de baixar."}
        </p>
        {report.isError && <ErrorState message="Não foi possível montar o relatório." pending={report.isFetching} retry={() => void report.refetch()} />}
        {report.data && count > 0 && <details className="group rounded-md border border-zinc-800 bg-zinc-950/60">
          <summary className="cursor-pointer select-none px-3 py-2 font-mono text-xs text-lime-400 hover:text-lime-300">Prévia do relatório</summary>
          <div className="max-h-96 overflow-y-auto border-t border-zinc-800 px-4 py-3 text-sm leading-6 text-zinc-400"><Markdown content={markdown} /></div>
        </details>}
      </CardContent>
    </Card>
  );
}
