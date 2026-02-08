import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useTasks() {
  return useQuery({
    queryKey: [api.tasks.list.path],
    queryFn: async () => {
      const res = await fetch(api.tasks.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Görevler yüklenemedi");
      return api.tasks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCompleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: number) => {
      const url = buildUrl(api.tasks.complete.path, { id: taskId });
      const res = await fetch(url, {
        method: api.tasks.complete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.tasks.complete.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Görev tamamlanamadı");
      }
      return api.tasks.complete.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.profiles.me.path] });
    },
  });
}
