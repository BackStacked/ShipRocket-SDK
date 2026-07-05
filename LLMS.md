# shiprocket-node — LLM / AI agent reference

Unofficial Node.js & TypeScript SDK for the Shiprocket API. This file is a dense API
reference intended for AI coding agents integrating this package — every exported
method, its exact signature, and the shape of its payload. For prose/examples see
README.md.

Package: `shiprocket-node` (npm). Node >= 18 required (uses native `fetch`). Zero
runtime dependencies. Ships ESM + CJS + `.d.ts`. Import everything from the root:
`import { Shiprocket, ShiprocketApiError, ... } from "shiprocket-node"`.

## Install

```sh
npm install shiprocket-node
```

## Client construction

```ts
import { Shiprocket } from "shiprocket-node";

new Shiprocket(config?: ShiprocketConfig)
```

```ts
interface ShiprocketConfig {
  email?: string;                  // required unless `token` is set
  password?: string;               // required unless `token` is set
  token?: string;                  // pre-generated bearer token; used as-is, never auto-refreshed
  baseUrl?: string;                // default "https://apiv2.shiprocket.in/v1/external"
  serviceabilityBaseUrl?: string;  // default "https://serviceability.shiprocket.in/v1/external" (blocked-pincode endpoints only)
  timeoutMs?: number;              // default 30000
  tokenTtlMs?: number;             // default ~9.5 days (Shiprocket tokens expire in ~10 days)
}
```

Pass exactly one auth mode: `{ email, password }` (auto-login + auto-refresh + retry
on 401) or `{ token }` (static, never refreshed). Do not pass both unless you intend
`token` to win (it takes precedence and disables auto-refresh).

Instance methods:
- `client.login(): Promise<string>` — force a fresh login, return the new token. Not needed for normal use — auth happens lazily on first request.
- `client.logout(): Promise<void>` — invalidate the session server-side and clear the local token cache.

All resource methods return `Promise<T>` where `T` is JSON already parsed from the
response body. Every response type is `T & Record<string, unknown>` (aliased as
`ShiprocketResponse<T>`) — known fields are typed, unknown fields still accessible.

## Errors

Every non-2xx HTTP response throws. Auth failures (missing credentials, failed
login, `/auth/login` returning non-200) throw `ShiprocketAuthError`, which extends
`ShiprocketApiError`. All other API errors throw `ShiprocketApiError` directly.

```ts
class ShiprocketApiError extends Error {
  status: number;              // HTTP status code
  code?: number | string;      // Shiprocket's `status_code` field, if present
  errors?: unknown;            // Shiprocket's `errors` field, if present (often field-level validation errors)
  data?: unknown;              // full parsed response body
  url?: string;
  method?: string;
}
class ShiprocketAuthError extends ShiprocketApiError {}
```

```ts
import { ShiprocketApiError, ShiprocketAuthError } from "shiprocket-node";
try {
  await client.orders.get(12345);
} catch (err) {
  if (err instanceof ShiprocketApiError) { /* err.status, err.message, err.errors */ }
  else throw err;
}
```

A `401` response on an authenticated request automatically triggers one forced
token refresh + retry before throwing (email/password mode only).

## File uploads

Bulk-import methods (`orders.importBulk`, `products.importBulk`,
`listings.importCatalogMappings`) take a `Blob` (Node 18+ has global `Blob`) and an
optional filename, and multipart-encode it internally — do not build `FormData`
yourself:

```ts
import { readFile } from "node:fs/promises";
const buf = await readFile("orders.csv");
await client.orders.importBulk(new Blob([buf]), "orders.csv");
```

## Resources

`client.<resource>.<method>(...)`. Parameter types below are TypeScript interfaces
exported from the package root (import by name if you want to type intermediate
variables, e.g. `import type { CreateAdhocOrderPayload } from "shiprocket-node"`).
`?` = optional field. Params objects marked `params?` may be omitted entirely.

### `orders`

```ts
createAdhoc(payload: CreateAdhocOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
createChannelOrder(payload: CreateChannelOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>  // CreateAdhocOrderPayload minus reseller_name/billing_isd_code/ewaybill_no/customer_gstin/invoice_number/order_type, plus required channel_id
updatePickupLocation(payload: UpdatePickupLocationPayload): Promise<ShiprocketResponse<unknown>>
updateDeliveryAddress(payload: UpdateDeliveryAddressPayload): Promise<ShiprocketResponse<unknown>>
update(payload: UpdateOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>  // Partial<CreateAdhocOrderPayload> & { order_id: string }
cancel(ids: number[]): Promise<ShiprocketResponse<unknown>>
addInventory(payload: AddInventoryPayload): Promise<ShiprocketResponse<unknown>>
mapUnmappedProducts(payload: MapUnmappedProductsPayload): Promise<ShiprocketResponse<unknown>>
importBulk(file: Blob, filename?: string): Promise<ShiprocketResponse<unknown>>  // default filename "orders.csv"
list(params?: ListOrdersParams): Promise<ShiprocketResponse<unknown>>
get(orderId: number | string): Promise<ShiprocketResponse<unknown>>
export(params?: ExportOrdersParams): Promise<ShiprocketResponse<unknown>>
```

```ts
interface OrderItemInput {
  name: string; sku: string; units: number; selling_price: number;
  discount?: number; tax?: number; hsn?: number;
}
interface CreateAdhocOrderPayload {
  order_id: string; order_date: string; pickup_location: string;
  comment?: string; reseller_name?: string; company_name?: string;
  billing_customer_name: string; billing_last_name?: string;
  billing_address: string; billing_address_2?: string; billing_isd_code?: string;
  billing_city: string; billing_pincode: string; billing_state: string;
  billing_country: string; billing_email: string; billing_phone: string;
  billing_alternate_phone?: string;
  shipping_is_billing: boolean;
  shipping_customer_name?: string; shipping_last_name?: string;
  shipping_address?: string; shipping_address_2?: string; shipping_city?: string;
  shipping_pincode?: string; shipping_country?: string; shipping_state?: string;
  shipping_email?: string; shipping_phone?: string;
  order_items: OrderItemInput[];
  payment_method: "Prepaid" | "COD";
  shipping_charges?: number; giftwrap_charges?: number; transaction_charges?: number;
  total_discount?: number; sub_total: number;
  length: number; breadth: number; height: number; weight: number;
  ewaybill_no?: string; customer_gstin?: string; invoice_number?: string; order_type?: string;
}
interface CreateOrderResponse {
  order_id: number; shipment_id: number; status: string; status_code: number;
  onboarding_completed_now?: number; awb_code?: string | number;
  courier_company_id?: number; courier_name?: string;
}
interface UpdatePickupLocationPayload { order_id: number[]; pickup_location: string; }
interface UpdateDeliveryAddressPayload {
  order_id: string; shipping_customer_name: string; shipping_phone: string;
  shipping_address: string; shipping_address_2?: string; shipping_city: string;
  shipping_state: string; shipping_country: string; shipping_pincode: string;
  shipping_email?: string; billing_alternate_phone?: string;
}
interface AddInventoryPayload {
  data: Array<{ order_id: string; order_product_id: string; quantity: string; action: string }>;
}
interface MapUnmappedProductsPayload {
  data: Array<{ order_id: string; order_product_id: string; master_sku: string }>;
}
interface ListOrdersParams {  // extends PaginationParams
  page?: number; per_page?: number; sort?: "ASC" | "DESC"; sort_by?: string; from?: string; to?: string;
  filter_by?: string; filter?: string; search?: string; pickup_location?: string;
  channel_id?: number; fbs?: 0 | 1; fbs_all_orders?: 0 | 1;
}
interface ExportOrdersParams { from?: string; to?: string; filter_by?: string; filter?: string; }
```

### `returns`

```ts
create(payload: CreateReturnOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
createExchange(payload: CreateExchangeOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
update(payload: UpdateReturnOrderPayload): Promise<ShiprocketResponse<unknown>>
list(params?: ListReturnOrdersParams): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ReturnOrderItemInput {
  sku: string; name: string; units: number; selling_price: number; discount?: number;
  qc_enable?: boolean; hsn?: string; brand?: string; qc_size?: string;
}
interface CreateReturnOrderPayload {
  order_id: string; order_date: string; channel_id?: string;
  pickup_customer_name: string; pickup_last_name?: string; company_name?: string;
  pickup_address: string; pickup_address_2?: string; pickup_city: string;
  pickup_state: string; pickup_country: string; pickup_pincode: number;
  pickup_email?: string; pickup_phone: string; pickup_isd_code?: string;
  shipping_customer_name: string; shipping_last_name?: string;
  shipping_address: string; shipping_address_2?: string; shipping_city: string;
  shipping_country: string; shipping_pincode: number; shipping_state: string;
  shipping_email?: string; shipping_isd_code?: string; shipping_phone: number;
  order_items: ReturnOrderItemInput[];
  payment_method: "Prepaid" | "COD"; total_discount?: string; sub_total: number;
  length: number; breadth: number; height: number; weight: number;
}
interface ExchangeOrderItemInput {
  name: string; selling_price: string; units: string; hsn?: string; sku: string;
  tax?: string; discount?: string; brand?: string; color?: string;
  exchange_item_id?: string; exchange_item_name?: string; exchange_item_sku?: string;
  qc_enable?: boolean; qc_product_name?: string; qc_product_image?: string;
  qc_brand?: string; qc_color?: string; qc_size?: string; accessories?: string;
  qc_used_check?: string; qc_sealtag_check?: string; qc_brand_box?: string;
  qc_check_damaged_product?: string;
}
interface CreateExchangeOrderPayload {
  order_items: ExchangeOrderItemInput[];
  buyer_pickup_first_name: string; buyer_pickup_last_name?: string; buyer_pickup_email?: string;
  buyer_pickup_address: string; buyer_pickup_address_2?: string; buyer_pickup_city: string;
  buyer_pickup_state: string; buyer_pickup_country: string; buyer_pickup_phone: string; buyer_pickup_pincode: string;
  buyer_shipping_first_name: string; buyer_shipping_last_name?: string; buyer_shipping_email?: string;
  buyer_shipping_address: string; buyer_shipping_address_2?: string; buyer_shipping_city: string;
  buyer_shipping_state: string; buyer_shipping_country: string; buyer_shipping_phone: string; buyer_shipping_pincode: string;
  seller_pickup_location_id: string; seller_shipping_location_id: string;
  exchange_order_id: string; return_order_id?: string;
  payment_method: "Prepaid" | "COD"; order_date: string; channel_id?: string;
  existing_order_id?: string; return_reason?: string; sub_total: string;
  shipping_charges?: string; giftwrap_charges?: string; total_discount?: string; transaction_charges?: string;
  exchange_length: string; exchange_breadth: string; exchange_height: string; exchange_weight: string;
  return_length: string; return_breadth: string; return_height: string; return_weight: string;
  qc_check?: string;
}
interface UpdateReturnOrderPayload {
  order_id: string; action: string[]; length?: string; breadth?: string; height?: string;
  return_warehouse_id?: number; weight?: number;
}
interface ListReturnOrdersParams { page?: number; per_page?: number; from?: string; to?: string; }
```

### `shipments`

```ts
list(params?: ListShipmentsParams): Promise<ShiprocketResponse<unknown>>
get(shipmentId: number | string): Promise<ShiprocketResponse<unknown>>
cancelByAwbs(awbs: string[]): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ListShipmentsParams { sort?: "ASC" | "DESC"; sort_by?: string; filter?: string; filter_by?: string; }
```

### `couriers`

```ts
assignAwb(payload: AssignAwbPayload): Promise<ShiprocketResponse<unknown>>
list(params?: ListCouriersParams): Promise<ShiprocketResponse<unknown>>
checkServiceability(params: CheckServiceabilityParams): Promise<CourierServiceabilityResponse>
generatePickup(payload: GeneratePickupPayload): Promise<ShiprocketResponse<unknown>>
uploadBlockedPincodes(payload: UploadBlockedPincodesPayload): Promise<ShiprocketResponse<unknown>>  // hits serviceabilityBaseUrl
getBlockedPincodes(params?: GetBlockedPincodesParams): Promise<ShiprocketResponse<unknown>>          // hits serviceabilityBaseUrl
```

```ts
interface AssignAwbPayload { shipment_id: number; courier_id?: number; status?: string; }
interface ListCouriersParams { type?: "active" | "inactive" | "all"; }
interface CheckServiceabilityParams {
  pickup_postcode: number; delivery_postcode: number; order_id?: number; cod?: 0 | 1;
  weight?: number; length?: number; breadth?: number; height?: number; declared_value?: number;
  mode?: "Surface" | "Air"; is_return?: 0 | 1; couriers_type?: 1; only_local?: 1; qc_check?: number;
}
interface AvailableCourierCompany {
  courier_company_id: number; courier_name: string; rate: number; freight_charge?: number;
  cod_charges?: number; cod?: number; is_surface?: number; min_weight?: number; etd?: string;
  estimated_delivery_days?: string; rating?: number; [key: string]: unknown;
}
interface CourierServiceabilityResponse {
  status: number;
  data: { available_courier_companies: AvailableCourierCompany[]; recommended_courier_company_id?: number;
          shiprocket_recommended_courier_id?: number; is_recommendation_enabled?: number; [key: string]: unknown; };
}
interface GeneratePickupPayload { shipment_id: number[]; }
interface UploadBlockedPincodesPayload { postcode: { delivery_blocked: string[] }; action: string; }
interface GetBlockedPincodesParams { is_download?: 1; search?: string; per_page?: number; current_page?: number; }
```

### `tracking`

```ts
byAwb(awbCode: string | number): Promise<ShiprocketResponse<unknown>>
byAwbs(awbs: Array<string | number>): Promise<ShiprocketResponse<unknown>>
byShipmentId(shipmentId: string | number): Promise<ShiprocketResponse<unknown>>
byOrderId(params: TrackByOrderIdParams): Promise<ShiprocketResponse<unknown>>
```

```ts
interface TrackByOrderIdParams { order_id: number | string; channel_id?: number | string; }
```

### `labels`

```ts
generateManifest(shipmentIds: number[]): Promise<ShiprocketResponse<GenerateManifestResponse>>
printManifest(orderIds: number[]): Promise<ShiprocketResponse<unknown>>
generateLabel(shipmentIds: number[]): Promise<ShiprocketResponse<GenerateLabelResponse>>
generateInvoice(orderIds: number[]): Promise<ShiprocketResponse<GenerateInvoiceResponse>>
```

```ts
interface GenerateManifestResponse { manifest_url?: string; status?: number; }
interface GenerateLabelResponse { label_created: number; label_url?: string; response?: string; }
interface GenerateInvoiceResponse { is_invoice_created: boolean; invoice_url?: string; not_created?: unknown[]; }
```

### `wrapper` (combined create + assign courier + label/manifest in one call)

```ts
forward(payload: ForwardShipmentPayload): Promise<ShiprocketResponse<ForwardShipmentResponse>>
return(payload: ReturnShipmentPayload): Promise<ShiprocketResponse<ForwardShipmentResponse>>
```

```ts
interface VendorDetails {
  email: string; phone: string; name: string; address: string; address_2?: string;
  city: string; state: string; country: string; pin_code: string; pickup_location: string;
}
interface ForwardShipmentPayload {
  mode?: "Surface" | "Air"; request_pickup?: boolean; print_label?: boolean; generate_manifest?: boolean;
  ewaybill_no?: string; courier_id?: number; reseller_name?: string;
  order_id: string; isd_code?: string; billing_isd_code?: string; order_date: string; channel_id?: string;
  company_name?: string; billing_customer_name: string; billing_last_name?: string;
  billing_address: string; billing_address_2?: string; billing_city: string; billing_state: string;
  billing_country: string; billing_pincode: number; billing_email: string; billing_phone: number;
  billing_alternate_phone?: number;
  shipping_is_billing: boolean; shipping_customer_name?: string; shipping_last_name?: string;
  shipping_address?: string; shipping_address_2?: string; shipping_city?: string; shipping_state?: string;
  shipping_country?: string; shipping_pincode?: number; shipping_email?: string; shipping_phone?: number;
  order_items: OrderItemInput[];  // from `orders` resource
  payment_method: "Prepaid" | "COD";
  shipping_charges?: number; giftwrap_charges?: number; transaction_charges?: number; total_discount?: number;
  sub_total: number; weight: number; length: number; breadth: number; height: number;
  pickup_location: string; customer_gstin?: string; vendor_details?: VendorDetails; order_type?: string;
  longitude?: number; latitude?: number; what3words_address?: string; is_document?: number;
}
interface ForwardShipmentResponse {
  order_id: number; shipment_id: number; awb_code?: string; courier_name?: string;
  label_url?: string; manifest_url?: string; pickup_scheduled_date?: string; status: string;
}
interface ReturnShipmentPayload {
  order_id: string; order_date: string; channel_id?: number;
  pickup_customer_name: string; pickup_last_name?: string; company_name?: string;
  pickup_address: string; pickup_address_2?: string; pickup_city: string; pickup_state: string;
  pickup_country: string; pickup_pincode: number; pickup_email: string; pickup_phone: string; pickup_isd_code?: string;
  shipping_customer_name: string; shipping_last_name?: string; shipping_address: string;
  shipping_address_2?: string; shipping_city: string; shipping_country: string; shipping_pincode: number;
  shipping_state: string; shipping_email: string; shipping_isd_code?: string; shipping_phone: number;
  order_items: ReturnOrderItemInput[];  // from `returns` resource
  payment_method: "Prepaid" | "COD"; total_discount?: string; sub_total: number;
  length: number; breadth: number; height: number; weight: number;
}
```

### `ndr` (non-delivery report)

```ts
list(params?: ListNdrShipmentsParams): Promise<ShiprocketResponse<unknown>>
get(awb: string | number): Promise<ShiprocketResponse<unknown>>
action(awb: string | number, payload: ActionNdrPayload): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ListNdrShipmentsParams { page?: number; per_page?: number; from?: string; to?: string; search?: string; }
interface ActionNdrPayload {
  action: "fake-attempt" | "re-attempt" | "return"; comments: string; phone?: string;
  proof_audio?: string; proof_image?: string; remarks?: string; address1?: string; address2?: string; deferred_date?: string;
}
```

### `pickupLocations`

```ts
list(): Promise<ShiprocketResponse<unknown>>
add(payload: AddPickupLocationPayload): Promise<ShiprocketResponse<unknown>>
```

```ts
interface AddPickupLocationPayload {
  pickup_location: string; name: string; email: string; phone: number | string;
  address: string; address_2?: string; city: string; state: string; country: string;
  pin_code: number | string; lat?: number; long?: number; address_type?: string;
  vendor_name?: string; gstin?: string;
}
```

### `products`

```ts
list(params?: ListProductsParams): Promise<ShiprocketResponse<unknown>>
get(productId: number | string): Promise<ShiprocketResponse<unknown>>
add(payload: AddProductPayload): Promise<ShiprocketResponse<unknown>>
convertToQcProduct(productId: number | string, payload: QcProductUpdatePayload): Promise<ShiprocketResponse<unknown>>
importBulk(file: Blob, filename?: string): Promise<ShiprocketResponse<unknown>>  // default filename "products.csv"
getSampleCsvUrl(): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ListProductsParams { page?: number; per_page?: number; sort?: "ASC" | "DESC"; sort_by?: string; filter?: string; filter_by?: string; }
interface ProductQcDetails { product_image: string; brand?: string; brand_tag?: string; color?: string; size?: string; product_imei?: string; serial_no?: string; }
interface AddProductPayload {
  sku: string; HSN?: string; name: string; tax_code?: string; type: "Single" | "Multiple"; qty: number;
  low_stock?: string; category_code: string; description?: string; brand?: string; size?: number;
  weight?: number; length?: number; width?: number; height?: number; ean?: string; upc?: string; isbn?: string;
  color?: string; imei_serialnumber?: string; cost_price?: number; mrp?: string; status?: boolean;
  image_url?: string; qc_details?: ProductQcDetails;
}
interface QcProductUpdatePayload {
  sku?: string; product_image?: string; brand_box?: string; brand?: string; color?: string;
  size?: string; serial_no?: string; check_damaged_product?: number;
}
```

### `listings`

```ts
list(params?: ListListingsParams): Promise<ShiprocketResponse<unknown>>
map(payload: MapChannelProductPayload): Promise<ShiprocketResponse<unknown>>
importCatalogMappings(file: Blob, filename?: string): Promise<ShiprocketResponse<unknown>>  // default filename "listings.csv"
exportMapped(): Promise<ShiprocketResponse<unknown>>
exportUnmapped(): Promise<ShiprocketResponse<unknown>>
getSampleCsvUrl(): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ListListingsParams { page?: number; per_page?: number; sort?: "ASC" | "DESC"; sort_by?: string; filter?: string; filter_by?: string; }
interface MapChannelProductPayload { product_id: number | string; listing_id: number | string; ID?: number | string; }
```

### `channels`

```ts
list(): Promise<ShiprocketResponse<unknown>>
create(payload: CreateCustomChannelPayload): Promise<ShiprocketResponse<unknown>>
```

```ts
interface CreateCustomChannelPayload { name: string; brand_name?: string; }
```

### `inventory`

```ts
list(params?: ListInventoryParams): Promise<ShiprocketResponse<unknown>>
update(productId: number | string, payload: UpdateInventoryPayload): Promise<ShiprocketResponse<unknown>>
```

```ts
interface ListInventoryParams { page?: number; per_page?: number; sort?: "ASC" | "DESC"; sort_by?: string; }
interface UpdateInventoryPayload { quantity: string | number; action: "add" | "subtract" | string; }
```

### `countries`

```ts
list(): Promise<ShiprocketResponse<unknown>>
getZones(countryId: number | string): Promise<ShiprocketResponse<unknown>>
getLocalityDetails(params: GetLocalityDetailsParams): Promise<ShiprocketResponse<unknown>>
```

```ts
interface GetLocalityDetailsParams { postcode: number | string; }
```

### `account`

```ts
getWalletBalance(): Promise<WalletBalanceResponse>
getStatement(params?: GetStatementParams): Promise<ShiprocketResponse<unknown>>
```

```ts
interface WalletBalanceResponse { status: number; data: { balance_amount: number; [key: string]: unknown; }; }
interface GetStatementParams { page?: number; per_page?: number; from?: string; to?: string; }
```

### `billing`

```ts
getDiscrepancyData(): Promise<ShiprocketResponse<unknown>>
```

### `imports`

```ts
checkResult(importId: number | string): Promise<ShiprocketResponse<unknown>>
```

### `international`

```ts
submitKyc(payload: InternationalKycPayload): Promise<ShiprocketResponse<unknown>>
addBankDetails(payload: AddBankDetailsPayload): Promise<ShiprocketResponse<unknown>>
createOrder(payload: CreateInternationalOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
updateOrder(payload: UpdateInternationalOrderPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
track(params: { order_id?: string | number; shipment_id?: string | number; awb?: string | number }): Promise<ShiprocketResponse<unknown>>
checkServiceability(params: InternationalServiceabilityParams): Promise<ShiprocketResponse<unknown>>
assignAwb(payload: AssignInternationalAwbPayload): Promise<ShiprocketResponse<unknown>>
generateManifest(payload: GenerateInternationalManifestPayload): Promise<ShiprocketResponse<unknown>>
forwardShipment(payload: ForwardInternationalShipmentPayload): Promise<ShiprocketResponse<CreateOrderResponse>>
```

```ts
interface KycDocument { attachment: unknown; document_name: string; document_value: string; }
interface InternationalKycPayload { organization_type: string; ip_address?: string; documents: KycDocument[]; }
interface AddBankDetailsPayload { bank_account_type: string; beneficiary_name: string; bank_ifsc_code: string; bank_account_number: string; }
interface InternationalOrderItemInput {
  name: string; sku: string; category_name?: string; tax?: string; hsn?: string; units: number;
  selling_price: number; discount?: number; category_id?: string; caetgroy_code?: string;
}
interface CreateInternationalOrderPayload {
  order_id: number | string; isd_code?: string; billing_isd_code?: string; order_date: string; channel_id?: number;
  billing_customer_name: string; billing_last_name?: string; billing_address: string; billing_address_2?: string;
  billing_city: string; billing_state: string; billing_country: string; billing_pincode: string; landmark?: string;
  shipping_is_billing: number; shipping_customer_name?: string; shipping_last_name?: string;
  shipping_address?: string; shipping_address_2?: string; shipping_city?: string; order_type?: number;
  shipping_country?: string; shipping_pincode?: string; shipping_state?: string; shipping_email?: string;
  product_category?: string; shipping_phone?: number; billing_alternate_phone?: string;
  order_items: InternationalOrderItemInput[]; payment_method: "Prepaid" | "COD";
  shipping_charges?: number; giftwrap_charges?: number; transaction_charges?: number; total_discount?: number;
  sub_total: number; weight: number; length: number; breadth: number; height: number; pickup_location_id: number;
  reseller_name?: string; company_name?: string; ewaybill_no?: string; customer_gstin?: string;
  is_order_revamp?: number; is_document?: number; delivery_challan?: boolean; order_tag?: string;
  purpose_of_shipment?: number; currency?: string; reasonOfExport?: number; commodity?: string; mies?: string;
  igstPaymentStatus?: string; Terms_Of_Invoice?: string; is_insurance_opt?: boolean;
}
interface UpdateInternationalOrderPayload extends Partial<CreateInternationalOrderPayload> { order_id: number | string; }
interface InternationalServiceabilityParams { order_id: number | string; }
interface AssignInternationalAwbPayload { shipment_id: number; courier_id: number; status?: string; }
interface GenerateInternationalManifestPayload { shipment_id: number[]; }
interface InternationalVendorDetails {
  email: string; phone: number; name: string; address: string; address_2?: string;
  city: string; state: string; country: string; pin_code: string; pickup_location: string;
}
interface ForwardInternationalShipmentPayload {
  order_id: string; order_date: string; channel_id?: string;
  billing_customer_name: string; billing_last_name?: string; billing_address: string;
  billing_city: string; billing_pincode: string; billing_state: string; billing_country: string;
  billing_email: string; billing_phone: string;
  shipping_is_billing: boolean; shipping_customer_name?: string; shipping_last_name?: string;
  shipping_address?: string; shipping_address_2?: string; shipping_city?: string; order_type?: number;
  shipping_country?: string; shipping_pincode?: string; shipping_state?: string; shipping_email?: string;
  product_category?: string; shipping_phone?: number;
  order_items: InternationalOrderItemInput[]; payment_method: "Prepaid" | "COD";
  sub_total: number; length: number; breadth: number; height: number; weight: number;
  pickup_location: string; vendor_details?: InternationalVendorDetails;
  purpose_of_shipment?: number; currency?: string; igstPaymentStatus?: string; Terms_Of_Invoice?: string;
  igst_amount?: number; ioss?: string; pickup_location_id?: number;
}
```

## Shared types

```ts
type ShiprocketResponse<T> = T & Record<string, unknown>;
interface PaginationParams { page?: number; per_page?: number; sort?: "ASC" | "DESC"; sort_by?: string; from?: string; to?: string; }
```

## Common mistakes to avoid

- Don't manually build a `FormData`/multipart request for CSV imports — use the resource's `importBulk`/`importCatalogMappings` method with a `Blob`.
- Don't call `client.login()` before every request — the client authenticates lazily and caches the token; only call it if you need to force a refresh.
- `couriers.uploadBlockedPincodes` / `couriers.getBlockedPincodes` hit a different host (`serviceabilityBaseUrl`) than every other method — this is handled internally, no special config needed unless you're behind a proxy that needs both hosts allow-listed.
- Amount/weight/pincode fields are inconsistently typed as `string` vs `number` across endpoints (mirrors the underlying Shiprocket API) — match the type in the interface exactly, TypeScript will reject the wrong one.
- `orders.list`/`shipments.list`/etc. all take an optional `params` object — pass `undefined` or omit it entirely to list without filters, don't pass `{}` expecting different behavior (both are equivalent here, but check per-endpoint docs on Shiprocket's side for default page size).
