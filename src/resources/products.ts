import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface ListProductsParams {
  page?: number;
  per_page?: number;
  sort?: "ASC" | "DESC";
  sort_by?: string;
  filter?: string;
  filter_by?: string;
}

export interface ProductQcDetails {
  product_image: string;
  brand?: string;
  brand_tag?: string;
  color?: string;
  size?: string;
  product_imei?: string;
  serial_no?: string;
}

export interface AddProductPayload {
  sku: string;
  HSN?: string;
  name: string;
  tax_code?: string;
  type: "Single" | "Multiple";
  qty: number;
  low_stock?: string;
  category_code: string;
  description?: string;
  brand?: string;
  size?: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  ean?: string;
  upc?: string;
  isbn?: string;
  color?: string;
  imei_serialnumber?: string;
  cost_price?: number;
  mrp?: string;
  status?: boolean;
  image_url?: string;
  qc_details?: ProductQcDetails;
}

export interface QcProductUpdatePayload {
  sku?: string;
  product_image?: string;
  brand_box?: string;
  brand?: string;
  color?: string;
  size?: string;
  serial_no?: string;
  check_damaged_product?: number;
}

export function createProductsResource(http: HttpClient) {
  return {
    list: (params?: ListProductsParams) => http.get<ShiprocketResponse<unknown>>("/products", { query: params }),

    get: (productId: number | string) => http.get<ShiprocketResponse<unknown>>(`/products/show/${productId}`),

    add: (payload: AddProductPayload) => http.post<ShiprocketResponse<unknown>>("/products", payload),

    convertToQcProduct: (productId: number | string, payload: QcProductUpdatePayload) =>
      http.post<ShiprocketResponse<unknown>>(`/products/qc-product-update/${productId}`, payload),

    importBulk: (file: Blob, filename = "products.csv") => {
      const form = new FormData();
      form.append("file", file, filename);
      return http.postForm<ShiprocketResponse<unknown>>("/products/import", form);
    },

    getSampleCsvUrl: () => http.get<ShiprocketResponse<unknown>>("/products/sample"),
  };
}
