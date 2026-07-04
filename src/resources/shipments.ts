import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface ListShipmentsParams {
  sort?: "ASC" | "DESC";
  sort_by?: string;
  filter?: string;
  filter_by?: string;
}

export function createShipmentsResource(http: HttpClient) {
  return {
    list: (params?: ListShipmentsParams) => http.get<ShiprocketResponse<unknown>>("/shipments", { query: params }),

    get: (shipmentId: number | string) => http.get<ShiprocketResponse<unknown>>(`/shipments/${shipmentId}`),

    cancelByAwbs: (awbs: string[]) =>
      http.post<ShiprocketResponse<unknown>>("/orders/cancel/shipment/awbs", { awbs }),
  };
}
