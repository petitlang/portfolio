import { createApiClient } from "@/lib/api/client";
import { createApiSource } from "./api-source";
import { fixtureSource } from "./fixture-source";
import type { ContentSource } from "./types";

export { localize } from "./localize";
export * from "./types";

let apiSource: ContentSource | undefined;

/**
 * Picks where pages read content at build time: "fixtures" (the default, and
 * what tests use) reads frontend/content/*.json; "api" reads the Spring Boot
 * API at NEXT_PUBLIC_API_BASE_URL.
 */
export function getContentSource(): ContentSource {
  const source = process.env.CONTENT_SOURCE ?? "fixtures";
  if (source === "fixtures") return fixtureSource;
  if (source === "api") {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!baseUrl) {
      throw new Error(
        "NEXT_PUBLIC_API_BASE_URL is required when CONTENT_SOURCE=api",
      );
    }
    apiSource ??= createApiSource(createApiClient(baseUrl));
    return apiSource;
  }
  throw new Error(`Unknown CONTENT_SOURCE: ${source}`);
}
