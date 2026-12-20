import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("blocks after the limit and frees up when the window passes", () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check("ip", 0).ok).toBe(true);
    expect(check("ip", 100).ok).toBe(true);
    const blocked = check("ip", 200);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBe(1);
    expect(check("other-ip", 200).ok).toBe(true);
    expect(check("ip", 1001).ok).toBe(true);
  });
});
