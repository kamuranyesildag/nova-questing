import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useShopItems() {
  return useQuery({
    queryKey: [api.shop.list.path],
    queryFn: async () => {
      const res = await fetch(api.shop.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Mağaza ürünleri yüklenemedi");
      return api.shop.list.responses[200].parse(await res.json());
    },
  });
}

export function useBuyItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: number) => {
      const url = buildUrl(api.shop.buy.path, { id: itemId });
      const res = await fetch(url, {
        method: api.shop.buy.method,
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json();
        // Try to parse as specific error schema first
        const validationError = api.shop.buy.responses[400].safeParse(errorData);
        if (validationError.success) throw new Error(validationError.data.message);
        
        throw new Error("Satın alma işlemi başarısız");
      }
      return api.shop.buy.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shop.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.profiles.me.path] });
    },
  });
}
