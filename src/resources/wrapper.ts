import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";
import type { OrderItemInput } from "./orders.js";
import type { ReturnOrderItemInput } from "./returns.js";

export interface VendorDetails {
  email: string;
  phone: string;
  name: string;
  address: string;
  address_2?: string;
  city: string;
  state: string;
  country: string;
  pin_code: string;
  pickup_location: string;
}

export interface ForwardShipmentPayload {
  mode?: "Surface" | "Air";
  request_pickup?: boolean;
  print_label?: boolean;
  generate_manifest?: boolean;
  ewaybill_no?: string;
  courier_id?: number;
  reseller_name?: string;
  order_id: string;
  isd_code?: string;
  billing_isd_code?: string;
  order_date: string;
  channel_id?: string;
  company_name?: string;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_address_2?: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_pincode: number;
  billing_email: string;
  billing_phone: number;
  billing_alternate_phone?: number;
  shipping_is_billing: boolean;
  shipping_customer_name?: string;
  shipping_last_name?: string;
  shipping_address?: string;
  shipping_address_2?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_country?: string;
  shipping_pincode?: number;
  shipping_email?: string;
  shipping_phone?: number;
  order_items: OrderItemInput[];
  payment_method: "Prepaid" | "COD";
  shipping_charges?: number;
  giftwrap_charges?: number;
  transaction_charges?: number;
  total_discount?: number;
  sub_total: number;
  weight: number;
  length: number;
  breadth: number;
  height: number;
  pickup_location: string;
  customer_gstin?: string;
  vendor_details?: VendorDetails;
  order_type?: string;
  longitude?: number;
  latitude?: number;
  what3words_address?: string;
  is_document?: number;
}

export interface ForwardShipmentResponse {
  order_id: number;
  shipment_id: number;
  awb_code?: string;
  courier_name?: string;
  label_url?: string;
  manifest_url?: string;
  pickup_scheduled_date?: string;
  status: string;
}

export interface ReturnShipmentPayload {
  order_id: string;
  order_date: string;
  channel_id?: number;
  pickup_customer_name: string;
  pickup_last_name?: string;
  company_name?: string;
  pickup_address: string;
  pickup_address_2?: string;
  pickup_city: string;
  pickup_state: string;
  pickup_country: string;
  pickup_pincode: number;
  pickup_email: string;
  pickup_phone: string;
  pickup_isd_code?: string;
  shipping_customer_name: string;
  shipping_last_name?: string;
  shipping_address: string;
  shipping_address_2?: string;
  shipping_city: string;
  shipping_country: string;
  shipping_pincode: number;
  shipping_state: string;
  shipping_email: string;
  shipping_isd_code?: string;
  shipping_phone: number;
  order_items: ReturnOrderItemInput[];
  payment_method: "Prepaid" | "COD";
  total_discount?: string;
  sub_total: number;
  length: number;
  breadth: number;
  height: number;
  weight: number;
}

export function createWrapperResource(http: HttpClient) {
  return {
    forward: (payload: ForwardShipmentPayload) =>
      http.post<ShiprocketResponse<ForwardShipmentResponse>>("/shipments/create/forward-shipment", payload),

    return: (payload: ReturnShipmentPayload) =>
      http.post<ShiprocketResponse<ForwardShipmentResponse>>("/shipments/create/return-shipment", payload),
  };
}
