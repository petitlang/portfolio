/**
 * Calls the admin API from the browser: with the session cookie, and with the
 * CSRF token on every change (the page cannot read the API's own cookies, so
 * it asks GET /api/v1/admin/csrf once).
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.petitlang.fyi";

export type Problem = {
  status?: number;
  title?: string;
  detail?: string;
  errors?: { field: string; message: string }[];
};

export class AdminApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: Problem,
  ) {
    super(problem.detail ?? problem.title ?? `HTTP ${status}`);
  }
}

let csrf: Promise<{ headerName: string; token: string }> | null = null;

function csrfToken() {
  csrf ??= fetch(`${API_BASE_URL}/api/v1/admin/csrf`, {
    credentials: "include",
  }).then((response) => {
    if (!response.ok) throw new AdminApiError(response.status, {});
    return response.json();
  });
  csrf.catch(() => {
    csrf = null;
  });
  return csrf;
}

/** Signing in gives the session a new CSRF token: ask again. */
export function forgetCsrfToken() {
  csrf = null;
}

export async function adminFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (method !== "GET") {
    const { headerName, token } = await csrfToken();
    headers.set(headerName, token);
  }
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method,
    headers,
    credentials: "include",
  });
}

/** Like adminFetch, for JSON answers; a refusal becomes an AdminApiError carrying the problem. */
export async function adminJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await adminFetch(path, init);
  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as Problem;
    throw new AdminApiError(response.status, problem);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}
