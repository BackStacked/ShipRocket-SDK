import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface ListInventoryParams {
  page?: number;
  per_page?: number;
  sort?: "ASC" | "DESC";
  sort_by?: string;
}

export interface UpdateInventoryPayload {
  quantity: string | number;
  action: "add" | "subtract" | string;
}

export function createInventoryResource(http: HttpClient) {
  return {
    list: (params?: ListInventoryParams) => http.get<ShiprocketResponse<unknown>>("/inventory", { query: params }),

    update: (productId: number | string, payload: UpdateInventoryPayload) =>
      http.put<ShiprocketResponse<unknown>>(`/inventory/${productId}/update`, payload),
  };
}
