import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface AddPickupLocationPayload {
  pickup_location: string;
  name: string;
  email: string;
  phone: number | string;
  address: string;
  address_2?: string;
  city: string;
  state: string;
  country: string;
  pin_code: number | string;
  lat?: number;
  long?: number;
  address_type?: string;
  vendor_name?: string;
  gstin?: string;
}

export function createPickupLocationsResource(http: HttpClient) {
  return {
    list: () => http.get<ShiprocketResponse<unknown>>("/settings/company/pickup"),

    add: (payload: AddPickupLocationPayload) =>
      http.post<ShiprocketResponse<unknown>>("/settings/company/addpickup", payload),
  };
}
