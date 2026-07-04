import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface ListNdrShipmentsParams {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  search?: string;
}

export interface ActionNdrPayload {
  action: "fake-attempt" | "re-attempt" | "return";
  comments: string;
  phone?: string;
  proof_audio?: string;
  proof_image?: string;
  remarks?: string;
  address1?: string;
  address2?: string;
  deferred_date?: string;
}

export function createNdrResource(http: HttpClient) {
  return {
    list: (params?: ListNdrShipmentsParams) => http.get<ShiprocketResponse<unknown>>("/ndr/all", { query: params }),

    get: (awb: string | number) => http.get<ShiprocketResponse<unknown>>(`/ndr/${awb}`),

    action: (awb: string | number, payload: ActionNdrPayload) =>
      http.post<ShiprocketResponse<unknown>>(`/ndr/${awb}/action`, payload),
  };
}
