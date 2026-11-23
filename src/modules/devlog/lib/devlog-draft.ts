/**
 * Rascunho de entrada vindo de outra tela (ex.: uma resposta do assistente).
 * Fica no sessionStorage só até o Devlog abrir e preencher o formulário; nada é salvo sem a pessoa confirmar.
 */
import { suggestTags } from "./suggest-tags";

const KEY = "patchnotes:devlog-draft";
const TITLE_MAX = 120;
const CONTENT_MAX = 20_000;

export type DevlogDraft = { title: string; content: string; tags: string };

function cut(text: string, max = TITLE_MAX) {
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const space = slice.lastIndexOf(" ");
  return `${(space > 40 ? slice.slice(0, space) : slice).trimEnd()}…`;
}

/** Tira a marcação de uma linha (#, **, _, `) e o dois-pontos do fim. */
function plain(line: string) {
  return line.replace(/^\s*#{1,6}\s+/, "").replace(/(\*\*|__|`)/g, "").replace(/^[*_]|[*_]$/g, "").replace(/\s+/g, " ").replace(/[:：]\s*$/, "").trim();
}

// Frases de abertura e de despedida que o assistente põe em volta do conteúdo e não interessam ao diário.
const OPENER = /^(claro|certo|com certeza|ótim[oa]|perfeito|beleza|boa|sim|olá|oi|entendi|aqui está|aqui vai|segue|vamos l[áa]|posso ajudar|que legal|excelente)\b/i;
const CLOSER = /^(espero|se (precisar|quiser|tiver)|qualquer (dúvida|coisa)|boa sorte|bom desenvolvimento|me (avise|diga|conte)|fico à disposição|caso (precise|queira))/i;

function paragraphs(text: string) {
  return text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
}

const isRule = (part: string) => /^([-*_])(\s*\1){2,}$/.test(part);

/** Corpo da entrada: a resposta sem a conversa de abertura/fechamento e sem separadores sobrando nas pontas. */
export function cleanAnswer(answer: string) {
  const parts = paragraphs(answer);
  if (parts.length > 1 && parts[0].length < 260 && !parts[0].includes("\n") && (OPENER.test(parts[0]) || /:\s*$/.test(parts[0]))) parts.shift();
  if (parts.length > 1 && parts[parts.length - 1].length < 260 && CLOSER.test(parts[parts.length - 1])) parts.pop();
  while (parts.length && isRule(parts[0])) parts.shift();
  while (parts.length && isRule(parts[parts.length - 1])) parts.pop();
  return parts.join("\n\n").trim() || answer.trim();
}

/** Pergunta falada vira título: tira vocativos e pedidos ("ow mano", "quero", "me ajuda a") e põe a inicial maiúscula. */
function titleFromQuestion(question: string | undefined) {
  let line = question?.split("\n").map((part) => part.trim()).find(Boolean)?.replace(/\s+/g, " ") ?? "";
  const fillers = /^(ow|oi|olá|ei|e aí|eae|opa|mano|cara|véi|bro|man|parça|por favor|pfv|pf|então|tipo|assistente|,|!|\s)+/i;
  const asks = /^(eu\s+)?(quero|queria|preciso( de)?|gostaria( de)?|me (ajuda|ajude|dá|da|de|dê|sugere|sugira|mostra|mostre|explica|explique)( a| com)?|pode(ria)?( me)? (fazer|criar|sugerir|ajudar)( com| a)?|faz|faça|cria|crie|sugere|sugira)\s+/i;
  for (let pass = 0; pass < 3; pass++) line = line.replace(fillers, "").replace(asks, "").trim();
  line = line.replace(/^(um|uma|uns|umas|o|a)\s+/i, "").replace(/[?!.]+$/, "").trim();
  if (line.length < 3) return null;
  return cut(line.charAt(0).toUpperCase() + line.slice(1));
}

/** Título: o primeiro título ou linha em negrito da resposta; se não houver, a pergunta reescrita. */
export function draftTitle(question: string | undefined, answer = "") {
  for (const row of cleanAnswer(answer).split("\n").slice(0, 8)) {
    // Linha em negrito só conta como título sem dois-pontos no fim ("**Novidades:**" é rótulo de seção, não título).
    const isHeading = /^\s*#{1,6}\s+\S/.test(row) || (/^\s*(\*\*|__)[^*_]+(\*\*|__)\s*$/.test(row) && !/:\s*(\*\*|__)?\s*$/.test(row));
    const text = plain(row);
    if (isHeading && text.length >= 3 && text.length <= 140) return cut(text);
  }
  return titleFromQuestion(question) ?? "Sugestão do assistente";
}

export function draftFromAnswer(question: string | undefined, answer: string): DevlogDraft {
  const title = draftTitle(question, answer);
  let content = cleanAnswer(answer);
  // Se o título saiu da primeira linha da resposta, ela não se repete no corpo.
  const [first, ...rest] = content.split("\n");
  if (rest.join("").trim() && plain(first) === title) content = rest.join("\n").replace(/^\s*\n/, "").trim();
  content = content.slice(0, CONTENT_MAX);
  const tags = ["assistente", ...suggestTags(`${question ?? ""}\n${content}`, 3)];
  return { title, content, tags: tags.join(", ") };
}

export function saveDevlogDraft(draft: DevlogDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...draft, content: draft.content.slice(0, CONTENT_MAX) }));
    return true;
  } catch {
    return false;
  }
}

/** Lê e apaga o rascunho (só é usado uma vez). */
export function takeDevlogDraft(): DevlogDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    const value = JSON.parse(raw) as Partial<DevlogDraft>;
    if (typeof value.title !== "string" || typeof value.content !== "string") return null;
    return { title: value.title, content: value.content, tags: typeof value.tags === "string" ? value.tags : "" };
  } catch {
    return null;
  }
}
