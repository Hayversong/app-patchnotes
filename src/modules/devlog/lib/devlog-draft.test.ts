import { beforeEach, describe, expect, it, vi } from "vitest";

import { cleanAnswer, draftFromAnswer, draftTitle, saveDevlogDraft, takeDevlogDraft } from "./devlog-draft";
import { suggestTags } from "./suggest-tags";

describe("rascunho do devlog", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
  });

  it("sem título na resposta, reescreve a pergunta sem o jeito falado", () => {
    expect(draftTitle("\n  Ideia de   pulo duplo\nmais detalhes")).toBe("Ideia de pulo duplo");
    expect(draftTitle("ow mano quero um teste de pulo com dash")).toBe("Teste de pulo com dash");
    expect(draftTitle("me ajuda a balancear o chefe final?")).toBe("Balancear o chefe final");
  });

  it("prefere o título da própria resposta e tira a conversa de abertura", () => {
    const answer = "Claro, posso ajudar com isso! Aqui está um exemplo:\n\n---\n\n**Versão 1.1: Sistema de Pulo com Dash**\n\n**Novidades:**\n- **Pulo com Dash:** o jogador salta mais alto.\n\nEspero que ajude!";
    expect(draftTitle("ow mano quero um teste de pulo com dash", answer)).toBe("Versão 1.1: Sistema de Pulo com Dash");
    expect(cleanAnswer(answer)).toBe("**Versão 1.1: Sistema de Pulo com Dash**\n\n**Novidades:**\n- **Pulo com Dash:** o jogador salta mais alto.");
    const draft = draftFromAnswer("ow mano quero um teste de pulo com dash", answer);
    expect(draft.content.startsWith("**Novidades:**")).toBe(true);
    expect(draft.tags.split(", ")).toEqual(["assistente", "movimento"]);
  });

  it("não usa rótulo de seção como título", () => {
    expect(draftTitle("ow mano me ajuda com uma ideia de power-up de pulo", "**Funcionamento:**\n- O personagem salta mais alto.")).toBe("Ideia de power-up de pulo");
  });

  it("sugere marcadores pelo assunto, sem repetir os que já existem", () => {
    const text = "O chefe tem um combo de ataque; ajustei o cooldown e a dificuldade. A trilha sonora entra na fase 2.";
    expect(suggestTags(text)).toEqual(expect.arrayContaining(["combate", "balanceamento"]));
    expect(suggestTags(text, 5, ["Combate"])).not.toContain("combate");
    expect(suggestTags("parte do jogo")).toEqual([]);
    expect(suggestTags("nada a ver aqui")).toEqual([]);
  });

  it("corta títulos longos numa palavra e cai no padrão quando não há pergunta", () => {
    const title = draftTitle("palavra ".repeat(40));
    expect(title.length).toBeLessThanOrEqual(120);
    expect(title.endsWith("palavra…")).toBe(true);
    expect(draftTitle(undefined)).toBe("Sugestão do assistente");
  });

  it("entrega o rascunho uma vez só", () => {
    expect(saveDevlogDraft({ title: "Título", content: "Conteúdo da sugestão", tags: "assistente" })).toBe(true);
    expect(takeDevlogDraft()).toEqual({ title: "Título", content: "Conteúdo da sugestão", tags: "assistente" });
    expect(takeDevlogDraft()).toBeNull();
  });
});
