import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface GenerateManifestResponse {
  manifest_url?: string;
  status?: number;
}

export interface GenerateLabelResponse {
  label_created: number;
  label_url?: string;
  response?: string;
}

export interface GenerateInvoiceResponse {
  is_invoice_created: boolean;
  invoice_url?: string;
  not_created?: unknown[];
}

export function createLabelsResource(http: HttpClient) {
  return {
    generateManifest: (shipmentIds: number[]) =>
      http.post<ShiprocketResponse<GenerateManifestResponse>>("/manifests/generate", {
        shipment_id: shipmentIds,
      }),

    printManifest: (orderIds: number[]) =>
      http.post<ShiprocketResponse<unknown>>("/manifests/print", { order_ids: orderIds }),

    generateLabel: (shipmentIds: number[]) =>
      http.post<ShiprocketResponse<GenerateLabelResponse>>("/courier/generate/label", {
        shipment_id: shipmentIds,
      }),

    generateInvoice: (orderIds: number[]) =>
      http.post<ShiprocketResponse<GenerateInvoiceResponse>>("/orders/print/invoice", { ids: orderIds }),
  };
}
