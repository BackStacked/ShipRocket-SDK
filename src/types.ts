/** Generic Shiprocket API response — endpoints return varying shapes, so unknown fields are preserved. */
export type ShiprocketResponse<T> = T & Record<string, unknown>;

export interface PaginationParams {
  page?: number;
  per_page?: number;
  sort?: "ASC" | "DESC";
  sort_by?: string;
  from?: string;
  to?: string;
}
