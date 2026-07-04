import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export function createImportsResource(http: HttpClient) {
  return {
    checkResult: (importId: number | string) => http.get<ShiprocketResponse<unknown>>(`/errors/${importId}/check`),
  };
}
