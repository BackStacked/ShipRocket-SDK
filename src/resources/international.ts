import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";
import type { CreateOrderResponse } from "./orders.js";

export interface KycDocument {
  attachment: unknown;
  document_name: string;
  document_value: string;
}

export interface InternationalKycPayload {
  organization_type: string;
  ip_address?: string;
  documents: KycDocument[];
}

export interface AddBankDetailsPayload {
  bank_account_type: string;
  beneficiary_name: string;
  bank_ifsc_code: string;
  bank_account_number: string;
}

export interface InternationalOrderItemInput {
  name: string;
  sku: string;
  category_name?: string;
  tax?: string;
  hsn?: string;
  units: number;
  selling_price: number;
  discount?: number;
  category_id?: string;
  caetgroy_code?: string;
}

export interface CreateInternationalOrderPayload {
  order_id: number | string;
  isd_code?: string;
  billing_isd_code?: string;
  order_date: string;
  channel_id?: number;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_address_2?: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_pincode: string;
  landmark?: string;
  shipping_is_billing: number;
  shipping_customer_name?: string;
  shipping_last_name?: string;
  shipping_address?: string;
  shipping_address_2?: string;
  shipping_city?: string;
  order_type?: number;
  shipping_country?: string;
  shipping_pincode?: string;
  shipping_state?: string;
  shipping_email?: string;
  product_category?: string;
  shipping_phone?: number;
  billing_alternate_phone?: string;
  order_items: InternationalOrderItemInput[];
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
  pickup_location_id: number;
  reseller_name?: string;
  company_name?: string;
  ewaybill_no?: string;
  customer_gstin?: string;
  is_order_revamp?: number;
  is_document?: number;
  delivery_challan?: boolean;
  order_tag?: string;
  purpose_of_shipment?: number;
  currency?: string;
  reasonOfExport?: number;
  commodity?: string;
  mies?: string;
  igstPaymentStatus?: string;
  Terms_Of_Invoice?: string;
  is_insurance_opt?: boolean;
}

export interface UpdateInternationalOrderPayload extends Partial<CreateInternationalOrderPayload> {
  order_id: number | string;
}

export interface InternationalServiceabilityParams {
  order_id: number | string;
}

export interface AssignInternationalAwbPayload {
  shipment_id: number;
  courier_id: number;
  status?: string;
}

export interface GenerateInternationalManifestPayload {
  shipment_id: number[];
}

export interface InternationalVendorDetails {
  email: string;
  phone: number;
  name: string;
  address: string;
  address_2?: string;
  city: string;
  state: string;
  country: string;
  pin_code: string;
  pickup_location: string;
}

export interface ForwardInternationalShipmentPayload {
  order_id: string;
  order_date: string;
  channel_id?: string;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_city: string;
  billing_pincode: string;
  billing_state: string;
  billing_country: string;
  billing_email: string;
  billing_phone: string;
  shipping_is_billing: boolean;
  shipping_customer_name?: string;
  shipping_last_name?: string;
  shipping_address?: string;
  shipping_address_2?: string;
  shipping_city?: string;
  order_type?: number;
  shipping_country?: string;
  shipping_pincode?: string;
  shipping_state?: string;
  shipping_email?: string;
  product_category?: string;
  shipping_phone?: number;
  order_items: InternationalOrderItemInput[];
  payment_method: "Prepaid" | "COD";
  sub_total: number;
  length: number;
  breadth: number;
  height: number;
  weight: number;
  pickup_location: string;
  vendor_details?: InternationalVendorDetails;
  purpose_of_shipment?: number;
  currency?: string;
  igstPaymentStatus?: string;
  Terms_Of_Invoice?: string;
  igst_amount?: number;
  ioss?: string;
  pickup_location_id?: number;
}

export function createInternationalResource(http: HttpClient) {
  return {
    submitKyc: (payload: InternationalKycPayload) =>
      http.post<ShiprocketResponse<unknown>>("/international/settings/international_kyc", payload),

    addBankDetails: (payload: AddBankDetailsPayload) =>
      http.post<ShiprocketResponse<unknown>>("/international/settings/add-bank-details", payload),

    createOrder: (payload: CreateInternationalOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/international/orders/create/adhoc", payload),

    updateOrder: (payload: UpdateInternationalOrderPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/international/orders/update/adhoc", payload),

    track: (params: { order_id?: string | number; shipment_id?: string | number; awb?: string | number }) =>
      http.get<ShiprocketResponse<unknown>>("/international/orders/track", { query: params }),

    checkServiceability: (params: InternationalServiceabilityParams) =>
      http.get<ShiprocketResponse<unknown>>("/international/courier/serviceability", { query: params }),

    assignAwb: (payload: AssignInternationalAwbPayload) =>
      http.post<ShiprocketResponse<unknown>>("/international/courier/assign/awb", payload),

    generateManifest: (payload: GenerateInternationalManifestPayload) =>
      http.post<ShiprocketResponse<unknown>>("/international/manifests/generate", payload),

    forwardShipment: (payload: ForwardInternationalShipmentPayload) =>
      http.post<ShiprocketResponse<CreateOrderResponse>>("/international/shipments/create/forward-shipment", payload),
  };
}
