import { api } from "@/lib/axios";
import type {
  CreateDevlogRequest,
  CreateDevlogResponse,
  DevlogEntriesResponse,
} from "@/modules/devlog/types/devlog.types";

export async function getDevlogEntries(): Promise<DevlogEntriesResponse> {
  const { data } = await api.get<DevlogEntriesResponse>("/devlog/entries");
  return data;
}

export async function createDevlogEntry(payload: CreateDevlogRequest): Promise<CreateDevlogResponse> {
  const { data } = await api.post<CreateDevlogResponse>("/devlog/entries", payload);
  return data;
}

/** Uma página da lista (mais novas primeiro). Usada pelo relatório do dia para ir além das 100 mais recentes. */
export async function getDevlogPage(params: { limit?: number; cursor?: string }): Promise<DevlogEntriesResponse> {
  const { data } = await api.get<DevlogEntriesResponse>("/devlog/entries", { params });
  return data;
}

export async function deleteDevlogEntry(id: string): Promise<void> {
  await api.delete(`/devlog/entries/${encodeURIComponent(id)}`);
}
