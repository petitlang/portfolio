import createClient from "openapi-fetch";
import type { paths } from "./schema";

/** A typed client for the Spring Boot API; its types come from contracts/openapi.json. */
export function createApiClient(
  baseUrl: string,
  fetchImpl?: (input: Request) => Promise<Response>,
) {
  return createClient<paths>(
    fetchImpl ? { baseUrl, fetch: fetchImpl } : { baseUrl },
  );
}

export type ApiClient = ReturnType<typeof createApiClient>;
