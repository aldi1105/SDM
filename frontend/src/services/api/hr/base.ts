import { apiRequest, buildQueryString } from "@/lib/api-client";
import type { DashboardSummary, ListQueryParams } from "@/types/hr";

export function createCrudService<T, TPayload = Partial<T>>(basePath: string) {
  return {
    list: (params?: ListQueryParams) =>
      apiRequest<T[]>(`${basePath}${buildQueryString(params)}`),
    get: (id: number | string) => apiRequest<T>(`${basePath}/${id}`),
    create: (payload: TPayload) =>
      apiRequest<T>(basePath, { method: "POST", body: JSON.stringify(payload) }),
    update: (id: number | string, payload: TPayload) =>
      apiRequest<T>(`${basePath}/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    remove: (id: number | string) =>
      apiRequest<null>(`${basePath}/${id}`, { method: "DELETE" }),
  };
}

export const dashboardService = {
  summary: () => apiRequest<DashboardSummary>("/dashboard/summary"),
};
