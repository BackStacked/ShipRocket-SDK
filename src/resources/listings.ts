import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface ListListingsParams {
  page?: number;
  per_page?: number;
  sort?: "ASC" | "DESC";
  sort_by?: string;
  filter?: string;
  filter_by?: string;
}

export interface MapChannelProductPayload {
  product_id: number | string;
  listing_id: number | string;
  ID?: number | string;
}

export function createListingsResource(http: HttpClient) {
  return {
    list: (params?: ListListingsParams) => http.get<ShiprocketResponse<unknown>>("/listings", { query: params }),

    map: (payload: MapChannelProductPayload) => http.post<ShiprocketResponse<unknown>>("/listings/link", payload),

    importCatalogMappings: (file: Blob, filename = "listings.csv") => {
      const form = new FormData();
      form.append("file", file, filename);
      return http.postForm<ShiprocketResponse<unknown>>("/listings/import", form);
    },

    exportMapped: () => http.get<ShiprocketResponse<unknown>>("/listings/export/mapped"),

    exportUnmapped: () => http.get<ShiprocketResponse<unknown>>("/listings/export/unmapped"),

    getSampleCsvUrl: () => http.get<ShiprocketResponse<unknown>>("/listings/sample"),
  };
}
