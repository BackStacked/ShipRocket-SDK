import type { HttpClient } from "../http.js";
import type { PaginationParams, ShiprocketResponse } from "../types.js";
import type { CreateOrderResponse } from "./orders.js";

export interface ReturnOrderItemInput {
  sku: string;
  name: string;
  units: number;
  selling_price: number;
  discount?: number;
  qc_enable?: boolean;
  hsn?: string;
  brand?: string;
  qc_size?: string;
}

export interface CreateReturnOrderPayload {
  order_id: string;
  order_date: string;
  channel_id?: string;
  pickup_customer_name: string;
  pickup_last_name?: string;
  company_name?: string;
  pickup_address: string;
  pickup_address_2?: string;
  pickup_city: string;
  pickup_state: string;
  pickup_country: string;
  pickup_pincode: number;
  pickup_email?: string;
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
  shipping_email?: string;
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

export interface ExchangeOrderItemInput {
  name: string;
  selling_price: string;
  units: string;
  hsn?: string;
  sku: string;
  tax?: string;
  discount?: string;
  brand?: string;
  color?: string;
  exchange_item_id?: string;
  exchange_item_name?: string;
  exchange_item_sku?: string;
  qc_enable?: boolean;
  qc_product_name?: string;
  qc_product_image?: string;
  qc_brand?: string;
  qc_color?: string;
  qc_size?: string;
  accessories?: string;
  qc_used_check?: string;
  qc_sealtag_check?: string;
  qc_brand_box?: string;
  qc_check_damaged_product?: string;
}

export interface CreateExchangeOrderPayload {
  order_items: ExchangeOrderItemInput[];
  buyer_pickup_first_name: string;
  buyer_pickup_last_name?: string;
  buyer_pickup_email?: string;
  buyer_pickup_address: string;
  buyer_pickup_address_2?: string;
  buyer_pickup_city: string;
  buyer_pickup_state: string;
  buyer_pickup_country: string;
  buyer_pickup_phone: string;
  buyer_pickup_pincode: string;
  buyer_shipping_first_name: string;
  buyer_shipping_last_name?: string;
  buyer_shipping_email?: string;
  buyer_shipping_address: string;
  buyer_shipping_address_2?: string;
  buyer_shipping_city: string;
  buyer_shipping_state: string;
  buyer_shipping_country: string;
  buyer_shipping_phone: string;
  buyer_shipping_pincode: string;
  seller_pickup_location_id: string;
  seller_shipping_location_id: string;
  exchange_order_id: string;
  return_order_id?: string;
  payment_method: "Prepaid" | "COD";
  order_date: string;
  channel_id?: string;
  existing_order_id?: string;
  return_reason?: string;
  sub_total: string;
  shipping_charges?: string;
  giftwrap_charges?: string;
  total_discount?: string;
  transaction_charges?: string;
  exchange_length: string;
  exchange_breadth: string;
  exchange_height: string;
  exchange_weight: string;
  return_length: string;
  return_breadth: string;
  return_height: string;
  return_weight: string;
  qc_check?: string;
}

export interface UpdateReturnOrderPayload {
  order_id: string;
  action: string[];
  length?: string;
  breadth?: string;
  height?: string;
  return_warehouse_id?: number;
  weight?: number;
}

export interface ListReturnOrdersParams extends Pick<PaginationParams, "page" | "per_page" | "from" | "to"> {}

export function createReturnsResource(http: HttpClient) {
  return {
    create: (payload: CreateReturnOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/orders/create/return", payload),

    createExchange: (payload: CreateExchangeOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/orders/create/exchange", payload),

    update: (payload: UpdateReturnOrderPayload) => http.post<ShiprocketResponse<unknown>>("/orders/edit", payload),

    list: (params?: ListReturnOrdersParams) =>
      http.get<ShiprocketResponse<unknown>>("/orders/processing/return", { query: params }),
  };
}
