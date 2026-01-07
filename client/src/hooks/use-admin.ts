import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useDashboardStats() {
  return useQuery({
    queryKey: [api.admin.dashboard.path],
    queryFn: async () => {
      const res = await fetch(api.admin.dashboard.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.admin.dashboard.responses[200].parse(await res.json());
    },
  });
}

// Contractors
export function useContractors() {
  return useQuery({
    queryKey: [api.admin.contractors.list.path],
    queryFn: async () => {
      const res = await fetch(api.admin.contractors.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch contractors");
      return api.admin.contractors.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateContractor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.admin.contractors.create.input>) => {
      const res = await fetch(api.admin.contractors.create.path, {
        method: api.admin.contractors.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create contractor");
      return api.admin.contractors.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.admin.contractors.list.path] }),
  });
}

export function useUpdateContractor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & z.infer<typeof api.admin.contractors.update.input>) => {
      const url = buildUrl(api.admin.contractors.update.path, { id });
      const res = await fetch(url, {
        method: api.admin.contractors.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update contractor");
      return api.admin.contractors.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.admin.contractors.list.path] }),
  });
}

// Leads
export function useLeads() {
  return useQuery({
    queryKey: [api.admin.leads.list.path],
    queryFn: async () => {
      const res = await fetch(api.admin.leads.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leads");
      return api.admin.leads.list.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      const url = buildUrl(api.admin.leads.update.path, { id });
      const res = await fetch(url, {
        method: api.admin.leads.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update lead");
      return api.admin.leads.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.admin.leads.list.path] }),
  });
}

// Assignments
export function useAssignments() {
  return useQuery({
    queryKey: [api.admin.assignments.list.path],
    queryFn: async () => {
      const res = await fetch(api.admin.assignments.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch assignments");
      return api.admin.assignments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.admin.assignments.create.input>) => {
      // Coerce fees to numbers if strings
      const payload = {
          ...data,
          monthlyFee: Number(data.monthlyFee),
          landingPageId: Number(data.landingPageId),
          contractorId: Number(data.contractorId),
      }
      const res = await fetch(api.admin.assignments.create.path, {
        method: api.admin.assignments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create assignment");
      return api.admin.assignments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.admin.assignments.list.path] }),
  });
}
