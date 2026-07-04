import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface GetLocalityDetailsParams {
  postcode: number | string;
}

export function createCountriesResource(http: HttpClient) {
  return {
    list: () => http.get<ShiprocketResponse<unknown>>("/countries"),

    getZones: (countryId: number | string) => http.get<ShiprocketResponse<unknown>>(`/countries/show/${countryId}`),

    getLocalityDetails: (params: GetLocalityDetailsParams) =>
      http.get<ShiprocketResponse<unknown>>("/open/postcode/details", { query: params }),
  };
}
