import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface TrackByOrderIdParams {
  order_id: number | string;
  channel_id?: number | string;
}

export function createTrackingResource(http: HttpClient) {
  return {
    byAwb: (awbCode: string | number) => http.get<ShiprocketResponse<unknown>>(`/courier/track/awb/${awbCode}`),

    byAwbs: (awbs: Array<string | number>) =>
      http.post<ShiprocketResponse<unknown>>("/courier/track/awbs", { awbs }),

    byShipmentId: (shipmentId: string | number) =>
      http.get<ShiprocketResponse<unknown>>(`/courier/track/shipment/${shipmentId}`),

    byOrderId: (params: TrackByOrderIdParams) =>
      http.get<ShiprocketResponse<unknown>>("/courier/track", { query: params }),
  };
}
