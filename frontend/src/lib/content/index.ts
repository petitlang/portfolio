import { fixtureSource } from "./fixture-source";
import type { ContentSource } from "./types";

export { localize } from "./localize";
export * from "./types";

/**
 * Picks where pages read content at build time. Only "fixtures" exists in the
 * static-frontend phase; the Spring Boot API source plugs in here later.
 */
export function getContentSource(): ContentSource {
  const source = process.env.CONTENT_SOURCE ?? "fixtures";
  if (source === "fixtures") return fixtureSource;
  throw new Error(`Unknown CONTENT_SOURCE: ${source}`);
}
