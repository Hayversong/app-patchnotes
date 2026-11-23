import { describe, expect, it } from "vitest";

import { parseMarkdown } from "./markdown-blocks";

describe("parseMarkdown", () => {
  it("separa títulos, listas, separadores e parágrafos", () => {
    const blocks = parseMarkdown("## Patch 1.1\n\n**Novidades:**\n- Pulo duplo\n- Dash no ar\n\n---\n\n1. Primeiro\n2. Segundo\n\nTexto final\ncom quebra");
    expect(blocks.map((block) => block.kind)).toEqual(["heading", "paragraph", "list", "rule", "list", "paragraph"]);
    expect(blocks[2]).toMatchObject({ kind: "list", ordered: false, items: [{ text: "Pulo duplo" }, { text: "Dash no ar" }] });
    expect(blocks[4]).toMatchObject({ kind: "list", ordered: true, start: 1 });
    expect(blocks[5]).toMatchObject({ text: "Texto final\ncom quebra" });
  });

  it("mantém blocos de código como texto, sem interpretar o conteúdo", () => {
    const blocks = parseMarkdown("```\n<script>alert(1)</script>\n**não é negrito**\n```");
    expect(blocks).toEqual([{ kind: "code", text: "<script>alert(1)</script>\n**não é negrito**" }]);
  });
});
