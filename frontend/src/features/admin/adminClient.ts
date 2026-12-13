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

/** Signing in or out gives the session a new CSRF token: ask again. */
export function forgetCsrfToken() {
  csrf = null;
}

const CSRF_REFUSED = "missing or invalid CSRF token";
const sessionEnded = new Set<() => void>();

/** Calls `listener` whenever the API says the session is over (401); returns the way to stop. */
export function onSessionEnded(listener: () => void): () => void {
  sessionEnded.add(listener);
  return () => {
    sessionEnded.delete(listener);
  };
}

async function refusedForCsrf(response: Response) {
  if (response.status !== 403) return false;
  const problem = (await response
    .clone()
    .json()
    .catch(() => ({}))) as Problem;
  return problem.detail === CSRF_REFUSED;
}

/**
 * One admin API call. A change refused for its CSRF token (the session was
 * renewed since the token was asked) asks for a new token and is sent once
 * more; a 401 tells every `onSessionEnded` listener.
 */
export async function adminFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const send = async () => {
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
  };
  let response = await send();
  if (method !== "GET" && (await refusedForCsrf(response))) {
    forgetCsrfToken();
    response = await send();
  }
  if (response.status === 401) {
    forgetCsrfToken();
    for (const listener of sessionEnded) listener();
  }
  return response;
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
