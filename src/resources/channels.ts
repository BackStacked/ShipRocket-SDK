import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface CreateCustomChannelPayload {
  name: string;
  brand_name?: string;
}

export function createChannelsResource(http: HttpClient) {
  return {
    list: () => http.get<ShiprocketResponse<unknown>>("/channels"),

    create: (payload: CreateCustomChannelPayload) => http.post<ShiprocketResponse<unknown>>("/channels", payload),
  };
}
