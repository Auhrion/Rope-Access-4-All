import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useCities() {
  return useQuery({
    queryKey: [api.public.cities.path],
    queryFn: async () => {
      const res = await fetch(api.public.cities.path);
      if (!res.ok) throw new Error("Failed to fetch cities");
      return api.public.cities.responses[200].parse(await res.json());
    },
  });
}

export function useServices() {
  return useQuery({
    queryKey: [api.public.services.path],
    queryFn: async () => {
      const res = await fetch(api.public.services.path);
      if (!res.ok) throw new Error("Failed to fetch services");
      return api.public.services.responses[200].parse(await res.json());
    },
  });
}

export function useLandingPage(citySlug: string, serviceSlug: string) {
  return useQuery({
    queryKey: [api.public.landingPage.path, citySlug, serviceSlug],
    queryFn: async () => {
      const url = buildUrl(api.public.landingPage.path, { citySlug, serviceSlug });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch landing page");
      return api.public.landingPage.responses[200].parse(await res.json());
    },
    enabled: !!citySlug && !!serviceSlug,
  });
}

export function useCreateLead() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.public.createLead.input>) => {
      const res = await fetch(api.public.createLead.path, {
        method: api.public.createLead.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to submit lead");
      }
      return api.public.createLead.responses[201].parse(await res.json());
    },
  });
}
