/** The last path segment of a profile URL: the handle a visitor recognises. */
export function urlHandle(url: string): string {
  const segments = new URL(url).pathname.split("/").filter(Boolean);
  return segments.at(-1) ?? new URL(url).hostname;
}
