export interface ShiprocketApiErrorDetails {
  status: number;
  code?: number | string;
  errors?: unknown;
  data?: unknown;
  url?: string;
  method?: string;
}

/** Thrown for any non-2xx response from the Shiprocket API. */
export class ShiprocketApiError extends Error {
  readonly status: number;
  readonly code?: number | string;
  readonly errors?: unknown;
  readonly data?: unknown;
  readonly url?: string;
  readonly method?: string;

  constructor(message: string, details: ShiprocketApiErrorDetails) {
    super(message);
    this.name = "ShiprocketApiError";
    this.status = details.status;
    this.code = details.code;
    this.errors = details.errors;
    this.data = details.data;
    this.url = details.url;
    this.method = details.method;
    Object.setPrototypeOf(this, ShiprocketApiError.prototype);
  }
}

/** Thrown when authentication fails or credentials/token are missing. */
export class ShiprocketAuthError extends ShiprocketApiError {
  constructor(message: string, details: ShiprocketApiErrorDetails) {
    super(message, details);
    this.name = "ShiprocketAuthError";
    Object.setPrototypeOf(this, ShiprocketAuthError.prototype);
  }
}
