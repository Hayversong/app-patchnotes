import { describe, expect, it } from "vitest";

import { buildDailyReport, dayRange, formatPatch, localDayKey, reportFileName } from "./daily-report";

const entry = (id: string, createdAt: Date, extra: Partial<{ title: string; content: string; tags: string[] }> = {}) => ({
  id, createdAt: createdAt.toISOString(), title: extra.title ?? `Entrada ${id}`, content: extra.content ?? "Conteúdo da entrada.", tags: extra.tags ?? [],
});

describe("relatório do dia", () => {
  it("usa o dia local, inclusive perto da meia-noite", () => {
    expect(localDayKey(new Date(2026, 10, 23, 23, 59))).toBe("2026-11-23");
    const { start, end } = dayRange("2026-11-23");
    expect(start.getDate()).toBe(23);
    expect(end.getTime() - start.getTime()).toBeGreaterThanOrEqual(23 * 3600 * 1000);
    expect(reportFileName("2026-11-23")).toBe("devlog-2026-11-23.md");
    expect(formatPatch(7)).toBe("PATCH #007");
  });

  it("lista as entradas em ordem cronológica com resumo de patches e marcadores", () => {
    const report = buildDailyReport("2026-11-23", [
      { entry: entry("b", new Date(2026, 10, 23, 15, 30), { title: "Dash", tags: ["movimento", "balanceamento"], content: "## Ajustes\n- cooldown menor" }), patch: 5 },
      { entry: entry("a", new Date(2026, 10, 23, 9, 5), { title: "Pulo duplo", tags: ["movimento"] }), patch: 4 },
    ], new Date(2026, 10, 23, 18, 0));
    expect(report).toContain("- **Entradas:** 2");
    expect(report).toContain("- **Patches:** PATCH #004 a PATCH #005");
    expect(report).toContain("- **Marcadores:** movimento (2), balanceamento (1)");
    expect(report.indexOf("PATCH #004 · Pulo duplo")).toBeLessThan(report.indexOf("PATCH #005 · Dash"));
    // Títulos de dentro da entrada descem de nível para ficar abaixo do título da entrada.
    expect(report).toContain("#### Ajustes");
  });

  it("avisa quando o dia não tem entradas", () => {
    const report = buildDailyReport("2026-11-20", []);
    expect(report).toContain("- **Entradas:** 0");
    expect(report).toContain("Nenhuma entrada registrada neste dia.");
  });
});
