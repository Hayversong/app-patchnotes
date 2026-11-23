import type { DevlogEntry } from "@/modules/devlog/types/devlog.types";

/** "PATCH #007" */
export const formatPatch = (patch: number) => `PATCH #${String(patch).padStart(3, "0")}`;

const pad = (value: number) => String(value).padStart(2, "0");

/** Dia no fuso de quem usa, no formato do <input type="date"> (AAAA-MM-DD). */
export function localDayKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Início e fim (exclusivo) do dia local. */
export function dayRange(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  const start = new Date(year, month - 1, date);
  const end = new Date(year, month - 1, date + 1);
  return { start, end };
}

export function formatDay(day: string) {
  return dayRange(day).start.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

export type ReportEntry = { entry: DevlogEntry; patch: number | null };

/**
 * Relatório em Markdown das entradas de um dia, da primeira para a última (ordem em que aconteceram).
 * O texto de cada entrada vai como foi escrito; só os títulos de dentro descem de nível para não competir com o relatório.
 */
export function buildDailyReport(day: string, items: ReportEntry[], now = new Date()) {
  const ordered = [...items].sort((a, b) => a.entry.createdAt.localeCompare(b.entry.createdAt));
  const tags = new Map<string, number>();
  ordered.forEach(({ entry }) => entry.tags.forEach((tag) => tags.set(tag, (tags.get(tag) ?? 0) + 1)));
  const tagLine = [...tags].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag, count]) => `${tag} (${count})`).join(", ");
  const time = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  const lines = [
    `# Relatório do devlog: ${formatDay(day)}`,
    "",
    `- **Entradas:** ${ordered.length}`,
  ];
  if (ordered.length) {
    lines.push(`- **Período:** ${time(ordered[0].entry.createdAt)} às ${time(ordered[ordered.length - 1].entry.createdAt)}`);
    const patches = ordered.map(({ patch }) => patch).filter((patch): patch is number => patch !== null);
    if (patches.length) lines.push(`- **Patches:** ${formatPatch(Math.min(...patches))}${patches.length > 1 ? ` a ${formatPatch(Math.max(...patches))}` : ""}`);
    if (tagLine) lines.push(`- **Marcadores:** ${tagLine}`);
  }
  lines.push(`- **Gerado em:** ${now.toLocaleString("pt-BR")}`, "");

  if (!ordered.length) {
    lines.push("Nenhuma entrada registrada neste dia.", "");
    return lines.join("\n");
  }

  ordered.forEach(({ entry, patch }, index) => {
    lines.push("---", "", `## ${patch === null ? "" : `${formatPatch(patch)} · `}${entry.title}`, "", `_${time(entry.createdAt)}${entry.tags.length ? ` · ${entry.tags.join(", ")}` : ""}_`, "");
    lines.push(entry.content.trim().replace(/^(#{1,4})(\s)/gm, "##$1$2"), "");
    if (index === ordered.length - 1) lines.push("---", "");
  });
  return lines.join("\n");
}

export function reportFileName(day: string) {
  return `devlog-${day}.md`;
}
