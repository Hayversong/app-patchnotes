import { Fragment, type ReactNode } from "react";

import { parseMarkdown } from "@/lib/markdown-blocks";
import { cn } from "@/lib/utils";

/**
 * Leitor de Markdown pequeno e seguro: monta elementos React (sem HTML cru, nada de dangerouslySetInnerHTML),
 * então texto vindo do assistente ou da pessoa nunca vira código na página. Cobre o que o assistente costuma
 * escrever: títulos, negrito, itálico, código, listas, citações, separadores e blocos de código.
 */

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\s\n](?:[^*\n]*[^*\s\n])?\*|(?<![\p{L}\d])_[^_\s\n](?:[^_\n]*[^_\s\n])?_(?![\p{L}\d]))/u;

function inline(text: string, depth = 0): ReactNode[] {
  if (depth > 3) return [text];
  return text.split(INLINE).filter(Boolean).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={index} className="rounded bg-zinc-900 px-1 py-0.5 font-mono text-[0.85em] text-lime-200">{part.slice(1, -1)}</code>;
    }
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
      if (part.length > 4) return <strong key={index} className="font-semibold text-zinc-100">{inline(part.slice(2, -2), depth + 1)}</strong>;
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      if (part.length > 2) return <em key={index} className="italic text-zinc-300">{inline(part.slice(1, -1), depth + 1)}</em>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

/** Quebras de linha simples dentro de um parágrafo continuam como quebras. */
function lines(text: string) {
  return text.split("\n").map((line, index, all) => <Fragment key={index}>{inline(line)}{index < all.length - 1 && <br />}</Fragment>);
}

export function Markdown({ content, className }: { content: string; className?: string }) {
  const blocks = parseMarkdown(content);
  return (
    <div className={cn("min-w-0 space-y-3 break-words", className)}>
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "heading": {
            const Tag = block.level <= 2 ? "h3" : "h4";
            return <Tag key={index} className={cn("font-semibold text-zinc-100", block.level <= 2 ? "pt-1 text-base" : "text-sm")}>{inline(block.text)}</Tag>;
          }
          case "rule":
            return <hr key={index} className="border-zinc-800" />;
          case "code":
            return <pre key={index} className="overflow-x-auto rounded-md border border-zinc-800 bg-zinc-900/70 p-3 font-mono text-xs leading-5 text-zinc-200"><code>{block.text}</code></pre>;
          case "quote":
            return <blockquote key={index} className="border-l-2 border-lime-400/40 pl-3 text-zinc-300">{lines(block.text)}</blockquote>;
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List key={index} start={block.ordered && block.start !== 1 ? block.start : undefined} className={cn("space-y-1.5 pl-5 marker:text-lime-400/80", block.ordered ? "list-decimal marker:font-mono marker:text-xs" : "list-disc")}>
                {block.items.map((item, itemIndex) => <li key={itemIndex} className={cn("pl-1", item.indent === 1 && "ml-4", item.indent === 2 && "ml-8")}>{lines(item.text)}</li>)}
              </List>
            );
          }
          default:
            return <p key={index}>{lines(block.text)}</p>;
        }
      })}
    </div>
  );
}
