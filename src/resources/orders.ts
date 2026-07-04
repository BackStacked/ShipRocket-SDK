import type { HttpClient } from "../http.js";
import type { PaginationParams, ShiprocketResponse } from "../types.js";

export interface OrderItemInput {
  name: string;
  sku: string;
  units: number;
  selling_price: number;
  discount?: number;
  tax?: number;
  hsn?: number;
}

export interface CreateAdhocOrderPayload {
  order_id: string;
  order_date: string;
  pickup_location: string;
  comment?: string;
  reseller_name?: string;
  company_name?: string;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_address_2?: string;
  billing_isd_code?: string;
  billing_city: string;
  billing_pincode: string;
  billing_state: string;
  billing_country: string;
  billing_email: string;
  billing_phone: string;
  billing_alternate_phone?: string;
  shipping_is_billing: boolean;
  shipping_customer_name?: string;
  shipping_last_name?: string;
  shipping_address?: string;
  shipping_address_2?: string;
  shipping_city?: string;
  shipping_pincode?: string;
  shipping_country?: string;
  shipping_state?: string;
  shipping_email?: string;
  shipping_phone?: string;
  order_items: OrderItemInput[];
  payment_method: "Prepaid" | "COD";
  shipping_charges?: number;
  giftwrap_charges?: number;
  transaction_charges?: number;
  total_discount?: number;
  sub_total: number;
  length: number;
  breadth: number;
  height: number;
  weight: number;
  ewaybill_no?: string;
  customer_gstin?: string;
  invoice_number?: string;
  order_type?: string;
}

export interface CreateChannelOrderPayload extends Omit<CreateAdhocOrderPayload, "reseller_name" | "billing_isd_code" | "ewaybill_no" | "customer_gstin" | "invoice_number" | "order_type"> {
  channel_id: string;
}

export interface CreateOrderResponse {
  order_id: number;
  shipment_id: number;
  status: string;
  status_code: number;
  onboarding_completed_now?: number;
  awb_code?: string | number;
  courier_company_id?: number;
  courier_name?: string;
}

export interface UpdatePickupLocationPayload {
  order_id: number[];
  pickup_location: string;
}

export interface UpdateDeliveryAddressPayload {
  order_id: string;
  shipping_customer_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_address_2?: string;
  shipping_city: string;
  shipping_state: string;
  shipping_country: string;
  shipping_pincode: string;
  shipping_email?: string;
  billing_alternate_phone?: string;
}

export interface UpdateOrderPayload extends Partial<CreateAdhocOrderPayload> {
  order_id: string;
  channel_id?: string;
  is_document?: string;
}

export interface AddInventoryPayload {
  data: Array<{
    order_id: string;
    order_product_id: string;
    quantity: string;
    action: string;
  }>;
}

export interface MapUnmappedProductsPayload {
  data: Array<{
    order_id: string;
    order_product_id: string;
    master_sku: string;
  }>;
}

export interface ListOrdersParams extends PaginationParams {
  filter_by?: string;
  filter?: string;
  search?: string;
  pickup_location?: string;
  channel_id?: number;
  fbs?: 0 | 1;
  fbs_all_orders?: 0 | 1;
}

export interface ExportOrdersParams {
  from?: string;
  to?: string;
  filter_by?: string;
  filter?: string;
}

export function createOrdersResource(http: HttpClient) {
  return {
    createAdhoc: (payload: CreateAdhocOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/orders/create/adhoc", payload),

    createChannelOrder: (payload: CreateChannelOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/orders/create", payload),

    updatePickupLocation: (payload: UpdatePickupLocationPayload) =>
      http.patch<ShiprocketResponse<unknown>>("/orders/address/pickup", payload),

    updateDeliveryAddress: (payload: UpdateDeliveryAddressPayload) =>
      http.post<ShiprocketResponse<unknown>>("/orders/address/update", payload),

    update: (payload: UpdateOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/orders/update/adhoc", payload),

    cancel: (ids: number[]) => http.post<ShiprocketResponse<unknown>>("/orders/cancel", { ids }),

    addInventory: (payload: AddInventoryPayload) =>
      http.patch<ShiprocketResponse<unknown>>("/orders/fulfill", payload),

    mapUnmappedProducts: (payload: MapUnmappedProductsPayload) =>
      http.patch<ShiprocketResponse<unknown>>("/orders/mapping", payload),

    importBulk: (file: Blob, filename = "orders.csv") => {
      const form = new FormData();
      form.append("file", file, filename);
      return http.postForm<ShiprocketResponse<unknown>>("/orders/import", form);
    },

    list: (params?: ListOrdersParams) => http.get<ShiprocketResponse<unknown>>("/orders", { query: params }),

    get: (orderId: number | string) => http.get<ShiprocketResponse<unknown>>(`/orders/show/${orderId}`),

    export: (params?: ExportOrdersParams) => http.post<ShiprocketResponse<unknown>>("/orders/export", params),
  };
}
