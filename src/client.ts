import { TokenManager } from "./auth.js";
import { HttpClient } from "./http.js";
import { createAccountResource } from "./resources/account.js";
import { createBillingResource } from "./resources/billing.js";
import { createChannelsResource } from "./resources/channels.js";
import { createCountriesResource } from "./resources/countries.js";
import { createCouriersResource } from "./resources/couriers.js";
import { createImportsResource } from "./resources/imports.js";
import { createInternationalResource } from "./resources/international.js";
import { createInventoryResource } from "./resources/inventory.js";
import { createLabelsResource } from "./resources/labels.js";
import { createListingsResource } from "./resources/listings.js";
import { createNdrResource } from "./resources/ndr.js";
import { createOrdersResource } from "./resources/orders.js";
import { createPickupLocationsResource } from "./resources/pickup-locations.js";
import { createProductsResource } from "./resources/products.js";
import { createReturnsResource } from "./resources/returns.js";
import { createShipmentsResource } from "./resources/shipments.js";
import { createTrackingResource } from "./resources/tracking.js";
import { createWrapperResource } from "./resources/wrapper.js";

const DEFAULT_BASE_URL = "https://apiv2.shiprocket.in/v1/external";
const DEFAULT_SERVICEABILITY_BASE_URL = "https://serviceability.shiprocket.in/v1/external";
const DEFAULT_TIMEOUT_MS = 30_000;
/** Shiprocket bearer tokens are valid for ~10 days; refresh a little early to be safe. */
const DEFAULT_TOKEN_TTL_MS = 9.5 * 24 * 60 * 60 * 1000;
const PACKAGE_VERSION = "0.1.0";

export interface ShiprocketConfig {
  /** Shiprocket API user email. Required unless `token` is supplied. */
  email?: string;
  /** Shiprocket API user password. Required unless `token` is supplied. */
  password?: string;
  /** A pre-generated bearer token. When supplied, it is used as-is and never refreshed automatically. */
  token?: string;
  /** Override the core API base URL (default: `https://apiv2.shiprocket.in/v1/external`). */
  baseUrl?: string;
  /** Override the serviceability API base URL used for blocked-pincode endpoints. */
  serviceabilityBaseUrl?: string;
  /** Request timeout in milliseconds (default: 30000). */
  timeoutMs?: number;
  /** How long a freshly-issued token is cached before re-authenticating (default: ~9.5 days). */
  tokenTtlMs?: number;
}

export class Shiprocket {
  readonly orders: ReturnType<typeof createOrdersResource>;
  readonly returns: ReturnType<typeof createReturnsResource>;
  readonly couriers: ReturnType<typeof createCouriersResource>;
  readonly shipments: ReturnType<typeof createShipmentsResource>;
  readonly labels: ReturnType<typeof createLabelsResource>;
  readonly wrapper: ReturnType<typeof createWrapperResource>;
  readonly ndr: ReturnType<typeof createNdrResource>;
  readonly tracking: ReturnType<typeof createTrackingResource>;
  readonly pickupLocations: ReturnType<typeof createPickupLocationsResource>;
  readonly international: ReturnType<typeof createInternationalResource>;
  readonly account: ReturnType<typeof createAccountResource>;
  readonly products: ReturnType<typeof createProductsResource>;
  readonly listings: ReturnType<typeof createListingsResource>;
  readonly channels: ReturnType<typeof createChannelsResource>;
  readonly inventory: ReturnType<typeof createInventoryResource>;
  readonly countries: ReturnType<typeof createCountriesResource>;
  readonly billing: ReturnType<typeof createBillingResource>;
  readonly imports: ReturnType<typeof createImportsResource>;

  private readonly tokenManager: TokenManager;
  private readonly http: HttpClient;

  constructor(config: ShiprocketConfig = {}) {
    const baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
    const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const userAgent = `shiprocket-node/${PACKAGE_VERSION}`;

    this.tokenManager = new TokenManager({
      email: config.email,
      password: config.password,
      token: config.token,
      authBaseUrl: baseUrl,
      timeoutMs,
      tokenTtlMs: config.tokenTtlMs ?? DEFAULT_TOKEN_TTL_MS,
      userAgent,
    });

    const getAuthHeader = async (forceRefresh: boolean) => `Bearer ${await this.tokenManager.getToken(forceRefresh)}`;

    this.http = new HttpClient({ baseUrl, timeoutMs, userAgent, getAuthHeader });

    const serviceabilityHttp = new HttpClient({
      baseUrl: config.serviceabilityBaseUrl ?? DEFAULT_SERVICEABILITY_BASE_URL,
      timeoutMs,
      userAgent,
      getAuthHeader,
    });

    this.orders = createOrdersResource(this.http);
    this.returns = createReturnsResource(this.http);
    this.couriers = createCouriersResource(this.http, serviceabilityHttp);
    this.shipments = createShipmentsResource(this.http);
    this.labels = createLabelsResource(this.http);
    this.wrapper = createWrapperResource(this.http);
    this.ndr = createNdrResource(this.http);
    this.tracking = createTrackingResource(this.http);
    this.pickupLocations = createPickupLocationsResource(this.http);
    this.international = createInternationalResource(this.http);
    this.account = createAccountResource(this.http);
    this.products = createProductsResource(this.http);
    this.listings = createListingsResource(this.http);
    this.channels = createChannelsResource(this.http);
    this.inventory = createInventoryResource(this.http);
    this.countries = createCountriesResource(this.http);
    this.billing = createBillingResource(this.http);
    this.imports = createImportsResource(this.http);
  }

  /** Forces a fresh login and returns the new bearer token. Rarely needed — the client authenticates lazily on first request. */
  login(): Promise<string> {
    return this.tokenManager.getToken(true);
  }

  /** Invalidates the current session token on Shiprocket's side and clears the local cache. */
  async logout(): Promise<void> {
    await this.http.post("/auth/logout");
    this.tokenManager.clear();
  }
}
