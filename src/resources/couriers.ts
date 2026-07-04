import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface AssignAwbPayload {
  shipment_id: number;
  courier_id?: number;
  status?: string;
}

export interface ListCouriersParams {
  type?: "active" | "inactive" | "all";
}

export interface CheckServiceabilityParams {
  pickup_postcode: number;
  delivery_postcode: number;
  order_id?: number;
  cod?: 0 | 1;
  weight?: number;
  length?: number;
  breadth?: number;
  height?: number;
  declared_value?: number;
  mode?: "Surface" | "Air";
  is_return?: 0 | 1;
  couriers_type?: 1;
  only_local?: 1;
  qc_check?: number;
}

export interface AvailableCourierCompany {
  courier_company_id: number;
  courier_name: string;
  rate: number;
  freight_charge?: number;
  cod_charges?: number;
  cod?: number;
  is_surface?: number;
  min_weight?: number;
  etd?: string;
  estimated_delivery_days?: string;
  rating?: number;
  [key: string]: unknown;
}

export interface CourierServiceabilityResponse {
  status: number;
  data: {
    available_courier_companies: AvailableCourierCompany[];
    recommended_courier_company_id?: number;
    shiprocket_recommended_courier_id?: number;
    is_recommendation_enabled?: number;
    [key: string]: unknown;
  };
}

export interface GeneratePickupPayload {
  shipment_id: number[];
}

export interface UploadBlockedPincodesPayload {
  postcode: {
    delivery_blocked: string[];
  };
  action: string;
}

export interface GetBlockedPincodesParams {
  is_download?: 1;
  search?: string;
  per_page?: number;
  current_page?: number;
}

export function createCouriersResource(http: HttpClient, serviceabilityHttp: HttpClient) {
  return {
    assignAwb: (payload: AssignAwbPayload) =>
      http.post<ShiprocketResponse<unknown>>("/courier/assign/awb", payload),

    list: (params?: ListCouriersParams) =>
      http.get<ShiprocketResponse<unknown>>("/courier/courierListWithCounts", { query: params }),

    checkServiceability: (params: CheckServiceabilityParams) =>
      http.get<CourierServiceabilityResponse>("/courier/serviceability/", { query: params }),

    generatePickup: (payload: GeneratePickupPayload) =>
      http.post<ShiprocketResponse<unknown>>("/courier/generate/pickup", payload),

    uploadBlockedPincodes: (payload: UploadBlockedPincodesPayload) =>
      serviceabilityHttp.post<ShiprocketResponse<unknown>>("/blocked-pincodes/upload", payload),

    getBlockedPincodes: (params?: GetBlockedPincodesParams) =>
      serviceabilityHttp.get<ShiprocketResponse<unknown>>("/block-pincodes/get", { query: params }),
  };
}
