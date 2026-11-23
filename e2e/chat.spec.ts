import { expect, test, type WebSocketRoute } from "@playwright/test";

import { openChat, parseFrame } from "./helpers";

test("histórico vem por REST ao abrir a tela, nunca pelo WebSocket", async ({ page }) => {
  const frames: string[] = [];
  page.on("websocket", (socket) => socket.on("framereceived", (frame) => frames.push(parseFrame(frame.payload).type ?? "?")));
  const history = page.waitForResponse((response) => response.url().endsWith("/api/chat/history"));
  await openChat(page);
  expect((await history).status()).toBe(200);
  expect(frames).toEqual(["ready"]);
});

test("resposta em streaming token a token, com input bloqueado e indicador de digitando", async ({ page }) => {
  const frames: string[] = [];
  page.on("websocket", (socket) => socket.on("framereceived", (frame) => frames.push(parseFrame(frame.payload).type ?? "?")));
  await openChat(page);

  const message = page.locator("#message");
  const question = `Ideia curta de mecânica de pulo duplo (${Date.now()})`;
  await message.fill(question);
  await message.press("Enter");

  await expect(message).toBeDisabled();
  await expect(page.getByRole("button", { name: /Assistente digitando/ })).toBeVisible();
  await expect(message).toBeEnabled({ timeout: 120_000 });

  const tokens = frames.filter((type) => type === "token").length;
  expect(tokens).toBeGreaterThan(1);
  expect(frames).toContain("done");
  expect(frames.indexOf("done")).toBeGreaterThan(frames.lastIndexOf("token"));

  // Persistido no banco, com a contagem de tokens de cada mensagem.
  const user = page.getByRole("article", { name: "Você" }).filter({ hasText: question });
  await expect(user).toContainText(/\d+ tokens/);
  await page.reload();
  await expect(page.getByRole("article", { name: "Você" }).filter({ hasText: question })).toBeVisible();
  await expect(page.getByRole("article", { name: "Assistente" }).last()).toContainText(/\d+ tokens/);
});

test("Shift+Enter quebra a linha sem enviar", async ({ page }) => {
  await openChat(page);
  const message = page.locator("#message");
  await message.fill("linha 1");
  await message.press("Shift+Enter");
  await message.pressSequentially("linha 2");
  await expect(message).toHaveValue("linha 1\nlinha 2");
  await expect(message).toBeEnabled();
});

test("queda do WebSocket mostra aviso, bloqueia o envio e reconecta sozinho", async ({ page }) => {
  let first: WebSocketRoute | undefined;
  await page.routeWebSocket(/\/ws\/chat$/, (socket) => {
    socket.connectToServer();
    first ??= socket;
  });
  await openChat(page);

  await first?.close({ code: 1011, reason: "queda simulada" });
  const alert = page.getByRole("alert").filter({ hasText: "Conexão com o assistente perdida" });
  await expect(alert).toBeVisible();
  await expect(page.locator("#message")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Reconectar agora" })).toBeVisible();

  await expect(alert).toBeHidden({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Enviar mensagem" })).toBeEnabled();
});

test("resposta do assistente vai para o formulário do devlog para revisar antes de salvar", async ({ page }) => {
  await openChat(page);
  const message = page.locator("#message");
  const stamp = Date.now();
  const question = `ow mano me ajuda com uma ideia de power-up de pulo ${stamp}`;
  await message.fill(question);
  await message.press("Enter");
  await expect(message).toBeEnabled({ timeout: 120_000 });

  const answer = page.getByRole("article", { name: "Assistente" }).last();
  await answer.getByRole("button", { name: "Levar para o devlog" }).click();

  await expect(page).toHaveURL(/\/devlog$/);
  await expect(page.getByRole("status").filter({ hasText: "Veio do assistente" })).toBeVisible();
  // O título não é a pergunta crua: vem de um título da resposta ou da pergunta sem o "ow mano me ajuda com".
  const title = page.locator("#title");
  await expect(title).not.toHaveValue("");
  await expect(title).not.toHaveValue(question);
  await expect(title).not.toHaveValue(/^ow mano/i);
  await expect(page.locator("#content")).not.toHaveValue("");
  await expect(page.locator("#tags")).toHaveValue(/^assistente/);

  // Nada é salvo sozinho: a entrada só aparece depois de confirmar.
  const savedTitle = await title.inputValue();
  await expect(page.getByRole("heading", { name: savedTitle, exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Salvar entrada" }).click();
  await expect(page.getByRole("heading", { name: savedTitle, exact: true })).toBeVisible();
  await page.reload();
  await expect(title).toHaveValue("");
});

test("devlog mostra Markdown formatado e sugere marcadores pelo texto", async ({ page }) => {
  await page.goto("/devlog");
  const title = `Patch formatado ${Date.now()}`;
  await page.locator("#title").fill(title);
  await page.locator("#content").fill("**Novidades:**\n- Pulo duplo com dash\n- Chefe com combo novo\n\n---\n\nAjustei o cooldown do ataque.");
  const suggestions = page.getByRole("group", { name: "Marcadores sugeridos" });
  await expect(suggestions.getByRole("button", { name: "Adicionar marcador combate" })).toBeVisible();
  await suggestions.getByRole("button", { name: "Adicionar marcador movimento" }).click();
  await expect(page.locator("#tags")).toHaveValue("movimento");
  await expect(suggestions.getByRole("button", { name: "Adicionar marcador movimento" })).toHaveCount(0);
  await page.getByRole("button", { name: "Salvar entrada" }).click();

  const entry = page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: title }) });
  await expect(entry.locator("strong", { hasText: "Novidades:" })).toBeVisible();
  await expect(entry.locator("li", { hasText: "Pulo duplo com dash" })).toBeVisible();
  await expect(entry).not.toContainText("**");
});

test("apagar uma entrada pede confirmação e some da lista", async ({ page }) => {
  await page.goto("/devlog");
  const title = `Entrada para apagar ${Date.now()}`;
  await page.locator("#title").fill(title);
  await page.locator("#content").fill("Esta entrada existe só para ser apagada.");
  await page.getByRole("button", { name: "Salvar entrada" }).click();
  const card = page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: title }) });
  await expect(card).toBeVisible();

  // Cancelar não apaga.
  await card.getByRole("button", { name: `Apagar entrada ${title}` }).click();
  await card.getByRole("group", { name: "Confirmar exclusão" }).getByRole("button", { name: "Cancelar" }).click();
  await expect(card.getByRole("group", { name: "Confirmar exclusão" })).toHaveCount(0);

  await card.getByRole("button", { name: `Apagar entrada ${title}` }).click();
  const deleted = page.waitForResponse((response) => response.request().method() === "DELETE" && response.url().includes("/api/devlog/entries/"));
  await card.getByRole("group", { name: "Confirmar exclusão" }).getByRole("button", { name: "Apagar" }).click();
  expect((await deleted).status()).toBe(204);
  await expect(page.getByRole("status").filter({ hasText: `Entrada "${title}" apagada.` })).toBeVisible();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
});

test("relatório do dia baixa um Markdown com as entradas de hoje", async ({ page }) => {
  await page.goto("/devlog");
  const title = `Entrada do relatório ${Date.now()}`;
  await page.locator("#title").fill(title);
  await page.locator("#content").fill("**Feito hoje:** pulo duplo com dash.");
  await page.locator("#tags").fill("movimento");
  await page.getByRole("button", { name: "Salvar entrada" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  await page.getByRole("button", { name: "Relatório do dia" }).click();
  const panel = page.locator("#daily-report");
  await expect(panel.getByRole("status")).toContainText(/\d+ entradas? neste dia/);
  const download = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Baixar relatório (.md)" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^devlog-\d{4}-\d{2}-\d{2}\.md$/);
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf8");
  expect(text).toContain("# Relatório do devlog:");
  expect(text).toMatch(new RegExp(`## PATCH #\\d{3} · ${title}`));
  expect(text).toContain("**Feito hoje:** pulo duplo com dash.");

  // Um dia sem entradas gera só o resumo.
  await panel.getByLabel("Dia", { exact: true }).fill("2020-01-01");
  await expect(panel.getByRole("status")).toContainText("Nenhuma entrada neste dia");
});
