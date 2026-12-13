import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  adminFetch,
  forgetCsrfToken,
  onSessionEnded,
} from "@/features/admin/adminClient";

type Call = { url: string; method: string; csrf: string | null };

/** A fake admin API: answers from a queue and records each request. */
function fakeApi(answers: Response[]) {
  const calls: Call[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({
        url: String(url),
        method: init.method ?? "GET",
        csrf: new Headers(init.headers).get("X-CSRF-TOKEN"),
      });
      const answer = answers.shift();
      if (!answer) throw new Error(`unexpected request ${url}`);
      return answer;
    }),
  );
  return calls;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
const csrf = (token: string) => json({ headerName: "X-CSRF-TOKEN", token });

describe("admin client", () => {
  beforeEach(() => forgetCsrfToken());
  afterEach(() => vi.unstubAllGlobals());

  test("a refused CSRF token is renewed once and the change goes through", async () => {
    const calls = fakeApi([
      csrf("old"),
      json({ status: 403, detail: "missing or invalid CSRF token" }, 403),
      csrf("new"),
      json({ ok: true }),
    ]);

    const response = await adminFetch("/api/v1/admin/profile", {
      method: "PUT",
      body: "{}",
    });

    expect(response.status).toBe(200);
    expect(calls.filter((c) => c.method === "PUT").map((c) => c.csrf)).toEqual([
      "old",
      "new",
    ]);
  });

  test("a 401 tells the page that the session is over", async () => {
    fakeApi([json({ status: 401 }, 401)]);
    const ended = vi.fn();
    const stop = onSessionEnded(ended);

    await adminFetch("/api/v1/admin/profile");

    expect(ended).toHaveBeenCalledOnce();
    stop();
  });
});
