import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useSiteContent() {
  return useQuery({
    queryKey: ["site-content"],
    queryFn: async () => {
      const rows = await base44.entities.SiteContent.filter({ key: "main" });
      return rows[0] || null;
    },
    staleTime: 60_000,
  });
}