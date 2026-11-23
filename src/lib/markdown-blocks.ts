/** Divide o texto em blocos de Markdown (títulos, listas, código...). Sem dependência de React, para testar à parte. */
export type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "rule" }
  | { kind: "code"; text: string }
  | { kind: "list"; ordered: boolean; start: number; items: { text: string; indent: number }[] }
  | { kind: "quote"; text: string }
  | { kind: "paragraph"; text: string };

const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const FENCE = /^\s{0,3}```/;
const ITEM = /^(\s*)([-*+]|(\d{1,3})[.)])\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;

export function parseMarkdown(source: string): Block[] {
  const rows = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  const startsBlock = (row: string) => HEADING.test(row) || RULE.test(row) || FENCE.test(row) || ITEM.test(row) || QUOTE.test(row);
  while (i < rows.length) {
    const row = rows[i];
    if (!row.trim()) { i++; continue; }
    if (FENCE.test(row)) {
      const body: string[] = [];
      i++;
      while (i < rows.length && !FENCE.test(rows[i])) body.push(rows[i++]);
      i++; // fecha a cerca (ou acaba o texto)
      blocks.push({ kind: "code", text: body.join("\n") });
      continue;
    }
    const heading = HEADING.exec(row);
    if (heading) { blocks.push({ kind: "heading", level: heading[1].length, text: heading[2] }); i++; continue; }
    if (RULE.test(row)) { blocks.push({ kind: "rule" }); i++; continue; }
    const item = ITEM.exec(row);
    if (item) {
      const ordered = item[3] !== undefined;
      const list: Block = { kind: "list", ordered, start: ordered ? Number(item[3]) : 1, items: [] };
      while (i < rows.length) {
        const current = ITEM.exec(rows[i]);
        if (current && (current[3] !== undefined) === ordered) {
          list.items.push({ text: current[4], indent: Math.min(2, Math.floor(current[1].replace(/\t/g, "  ").length / 2)) });
          i++;
        } else if (!current && rows[i].trim() && /^\s{2,}/.test(rows[i]) && list.items.length) {
          list.items[list.items.length - 1].text += `\n${rows[i].trim()}`; // continuação do item
          i++;
        } else break;
      }
      blocks.push(list);
      continue;
    }
    if (QUOTE.test(row)) {
      const body: string[] = [];
      while (i < rows.length && QUOTE.test(rows[i])) body.push(QUOTE.exec(rows[i])![1]);
      blocks.push({ kind: "quote", text: body.join("\n") });
      continue;
    }
    const body: string[] = [];
    while (i < rows.length && rows[i].trim() && !startsBlock(rows[i])) body.push(rows[i++].trim());
    if (!body.length) { body.push(row.trim()); i++; }
    blocks.push({ kind: "paragraph", text: body.join("\n") });
  }
  return blocks;
}

