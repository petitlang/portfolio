import { afterEach, describe, expect, test } from "vitest";
import { liveStatusEnabled } from "@/lib/ops/status";

describe("live status", () => {
  const saved = process.env.NEXT_PUBLIC_LIVE_STATUS;
  afterEach(() => {
    if (saved === undefined) delete process.env.NEXT_PUBLIC_LIVE_STATUS;
    else process.env.NEXT_PUBLIC_LIVE_STATUS = saved;
  });

  test("is on unless the build turns it off", () => {
    delete process.env.NEXT_PUBLIC_LIVE_STATUS;
    expect(liveStatusEnabled()).toBe(true);
  });

  test("a build made before the API is live does not ask it, so no 'offline' banner", () => {
    process.env.NEXT_PUBLIC_LIVE_STATUS = "off";
    expect(liveStatusEnabled()).toBe(false);
  });
});
