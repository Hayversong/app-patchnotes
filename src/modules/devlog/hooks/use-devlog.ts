import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createDevlogEntry, deleteDevlogEntry, getDevlogEntries } from "@/modules/devlog/services/devlog.service";

export function useDevlogEntries() {
  return useQuery({ queryKey: ["devlog", "entries"], queryFn: getDevlogEntries });
}

export function useCreateDevlogEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDevlogEntry,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["devlog", "entries"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "metrics"] });
    },
  });
}

export function useDeleteDevlogEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDevlogEntry,
    // Apagar muda a lista, o total, o mapa de calor e os marcadores do dashboard e do perfil.
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["devlog"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
    ]),
  });
}
