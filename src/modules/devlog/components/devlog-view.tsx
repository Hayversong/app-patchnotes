"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, FileText, Plus } from "lucide-react";
import { AnimatedGroup } from "@/components/motion-primitives/animated-group";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, TextareaField } from "@/components/form-field";
import { DiscardChanges } from "@/components/discard-changes";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, Feedback, LoadingState } from "@/components/ui/feedback";
import { getApiErrorMessage } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { formOptions } from "@/lib/form-options";
import { DailyReportPanel } from "@/modules/devlog/components/daily-report-panel";
import { DevlogEntryCard } from "@/modules/devlog/components/devlog-entry-card";
import { useCreateDevlogEntry, useDeleteDevlogEntry, useDevlogEntries } from "@/modules/devlog/hooks/use-devlog";
import type { DevlogEntry } from "@/modules/devlog/types/devlog.types";
import { devlogSchema, type DevlogFormData } from "@/modules/devlog/schemas/devlog.schema";
import { useDashboardMetrics } from "@/modules/dashboard/hooks/use-dashboard";
import { takeDevlogDraft } from "@/modules/devlog/lib/devlog-draft";
import { suggestTags } from "@/modules/devlog/lib/suggest-tags";

export function DevlogView() {
  const entries = useDevlogEntries();
  const createEntry = useCreateDevlogEntry();
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean } | null>(null);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const metrics = useDashboardMetrics();
  const allEntries = useMemo(() => entries.data?.entries ?? [], [entries.data]);
  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    allEntries.forEach((entry) => entry.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [allEntries]);
  const activeFilter = tagFilter && tagCounts.some(([tag]) => tag === tagFilter) ? tagFilter : null;
  // Cada entrada é um "patch" do jogo: a mais antiga é o #001. A lista vem da mais nova para a mais antiga,
  // então o número sai do total de entradas (métricas) menos a posição na lista.
  const total = metrics.isFetching || entries.isFetching ? undefined : metrics.data?.totalEntries;
  const patchNumber = (entryId: string) => {
    const index = allEntries.findIndex((entry) => entry.id === entryId);
    return total === undefined || index < 0 || total - index < 1 ? null : total - index;
  };
  const visible = activeFilter ? allEntries.filter((entry) => entry.tags.includes(activeFilter)) : allEntries;
  const { register, handleSubmit, reset, setFocus, setValue, control, formState: { errors, touchedFields, isSubmitted, isDirty } } = useForm<DevlogFormData>({
    ...formOptions, resolver: zodResolver(devlogSchema), defaultValues: { title: "", content: "", tags: "" },
  });
  const [fromAssistant, setFromAssistant] = useState(false);
  const deleteEntry = useDeleteDevlogEntry();
  const [listStatus, setListStatus] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const removeEntry = async (entry: DevlogEntry) => {
    await deleteEntry.mutateAsync(entry.id);
    setListStatus(`Entrada "${entry.title}" apagada.`);
  };
  // Marcadores sugeridos pelo assunto do título e do texto, sem repetir os que já estão no campo.
  const [watchedTitle, watchedContent, watchedTags] = useWatch({ control, name: ["title", "content", "tags"] });
  const currentTags = useMemo(() => (watchedTags ?? "").split(",").map((tag) => tag.trim()).filter(Boolean), [watchedTags]);
  const tagSuggestions = useMemo(() => suggestTags(`${watchedTitle ?? ""}\n${watchedContent ?? ""}`, 5, currentTags), [watchedTitle, watchedContent, currentTags]);
  const addTag = (tag: string) => setValue("tags", [...currentTags, tag].join(", "), { shouldDirty: true, shouldTouch: true, shouldValidate: isSubmitted });

  // Resposta trazida do assistente: preenche o formulário (como alteração, para o "descartar" funcionar) e espera a revisão.
  useEffect(() => {
    const draft = takeDevlogDraft();
    if (!draft) return;
    setValue("title", draft.title, { shouldDirty: true });
    setValue("content", draft.content, { shouldDirty: true });
    setValue("tags", draft.tags, { shouldDirty: true });
    setFromAssistant(true);
    setFocus("title");
  }, [setValue, setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    setFeedback(null);
    setListStatus(null);
    try {
      await createEntry.mutateAsync({
        title: values.title, content: values.content,
        tags: values.tags?.split(",").map((tag) => tag.trim()).filter(Boolean),
      });
      reset();
      setFromAssistant(false);
      setFeedback({ message: "Entrada salva no seu diário." });
    } catch (error) {
      setFeedback({ message: getApiErrorMessage(error, "Não foi possível salvar a entrada. Seu texto foi mantido; tente novamente."), error: true });
    }
  });

  return (
    <div className="space-y-8">
      <PageHeading eyebrow="Histórico de desenvolvimento" title="Devlog" description="Registre avanços, decisões e aprendizados do seu jogo." aside={<Button type="button" variant="outline" aria-expanded={reportOpen} aria-controls="daily-report" onClick={() => setReportOpen((open) => !open)}><FileText aria-hidden="true" />Relatório do dia</Button>} />
      {reportOpen && <div id="daily-report"><DailyReportPanel onClose={() => setReportOpen(false)} /></div>}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Entradas do diário" className="min-w-0 space-y-4">
          {entries.isLoading && <LoadingState label="Carregando entradas..." />}
          {entries.isError && <ErrorState message="Não foi possível carregar as entradas." pending={entries.isFetching} retry={() => void entries.refetch()} />}
          {!entries.isError && entries.data?.entries.length === 0 && <EmptyState title="Seu diário começa aqui"><p>Registre o primeiro progresso do seu jogo.</p><Button type="button" variant="link" onClick={() => setFocus("title")}>Escrever primeira entrada</Button></EmptyState>}
          {listStatus && <p role="status" className="text-sm text-lime-300">{listStatus}</p>}
          {allEntries.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-400"><span className="font-mono text-foreground">{visible.length}</span> {visible.length === 1 ? "entrada" : "entradas"}{activeFilter && <> com <span className="font-mono text-lime-400">{activeFilter}</span></>}</p>
            {tagCounts.length > 0 && <div role="group" aria-label="Filtrar por marcador" className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-1">
              {[null, ...tagCounts.map(([tag]) => tag)].map((tag) => {
                const selected = activeFilter === tag;
                return <button key={tag ?? "todas"} type="button" aria-pressed={selected} onClick={() => setTagFilter(tag)} className={cn("shrink-0 rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400", selected ? "border-lime-400 bg-lime-400 text-zinc-950" : "border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200")}>{tag ?? "todas"}</button>;
              })}
            </div>}
          </div>}
          <AnimatedGroup className="space-y-4">
          {visible.map((entry) => (
            <DevlogEntryCard key={entry.id} entry={entry} patch={patchNumber(entry.id)} onDelete={removeEntry} />
          ))}
          </AnimatedGroup>
        </section>
        <aside className="order-first min-w-0 lg:order-none lg:sticky lg:top-8"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Plus aria-hidden="true" className="size-5 text-lime-400" /> Nova entrada</CardTitle></CardHeader><CardContent>
          <form method="post" onSubmit={onSubmit} onChange={() => setFeedback(null)} aria-busy={createEntry.isPending} noValidate>
            <fieldset disabled={createEntry.isPending} className="min-w-0 space-y-5">
              {fromAssistant && <p role="status" className="-mt-1 flex items-center gap-2 font-mono text-xs text-zinc-400"><Bot aria-hidden="true" className="size-3.5 shrink-0 text-lime-400" />Veio do assistente · revise antes de salvar</p>}
              <FormField id="title" label="Título" hint="Resuma seu progresso em pelo menos 3 caracteres." error={touchedFields.title || isSubmitted ? errors.title?.message : undefined} {...register("title")} />
              <TextareaField id="content" label="Progresso" rows={7} hint="O que você desenvolveu ou aprendeu? Use pelo menos 10 caracteres." error={touchedFields.content || isSubmitted ? errors.content?.message : undefined} {...register("content")} />
              <FormField id="tags" label="Marcadores (opcional)" hint="Separe por vírgulas. Exemplo: gameplay, combate." error={touchedFields.tags || isSubmitted ? errors.tags?.message : undefined} {...register("tags")} />
              {tagSuggestions.length > 0 && <div role="group" aria-label="Marcadores sugeridos" className="-mt-2 flex flex-wrap items-center gap-1.5">
                <span className="mr-0.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Sugestões</span>
                {tagSuggestions.map((tag) => <button key={tag} type="button" onClick={() => addTag(tag)} aria-label={`Adicionar marcador ${tag}`} className="inline-flex items-center gap-1 rounded-sm border border-dashed border-lime-400/30 px-2 py-0.5 font-mono text-xs text-lime-300 transition-colors hover:border-solid hover:border-lime-400/60 hover:bg-lime-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"><Plus aria-hidden="true" className="size-3" />{tag}</button>)}
              </div>}
              {feedback && <Feedback error={feedback.error}>{feedback.message}</Feedback>}
              <Button type="submit" className="w-full" loading={createEntry.isPending} loadingText="Salvando...">Salvar entrada</Button>
              <DiscardChanges disabled={!isDirty || createEntry.isPending} onConfirm={() => { reset(); setFeedback(null); setFromAssistant(false); }} />
            </fieldset>
          </form>
        </CardContent></Card></aside>
      </div>
    </div>
  );
}
