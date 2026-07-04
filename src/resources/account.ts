import type { HttpClient } from "../http.js";
import type { ShiprocketResponse } from "../types.js";

export interface GetStatementParams {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
}

export interface WalletBalanceResponse {
  status: number;
  data: {
    balance_amount: number;
    [key: string]: unknown;
  };
}

export function createAccountResource(http: HttpClient) {
  return {
    getWalletBalance: () => http.get<WalletBalanceResponse>("/account/details/wallet-balance"),

    getStatement: (params?: GetStatementParams) =>
      http.get<ShiprocketResponse<unknown>>("/account/details/statement", { query: params }),
  };
}
