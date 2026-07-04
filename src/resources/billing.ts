import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export function createBillingResource(http: HttpClient) {
  return {
    getDiscrepancyData: () => http.get<ShiprocketResponse<unknown>>("/billing/discrepancy"),
  };
}
