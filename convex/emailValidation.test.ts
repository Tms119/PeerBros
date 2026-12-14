// @vitest-environment node
import { describe, expect, test, vi } from "vitest";

vi.mock("node:dns/promises", () => ({
  default: {
    resolveMx: vi.fn(async (domain: string) => {
      if (domain === "realcompany.com" || domain === "gmail.com") {
        return [{ exchange: "mx.example.net", priority: 10 }];
      }
      throw Object.assign(new Error("ENOTFOUND"), { code: "ENOTFOUND" });
    }),
  },
}));

import { validateRealEmail } from "./emailValidation";

describe("validateRealEmail", () => {
  test("rejects disposable, placeholder, and non-MX domains", async () => {
    expect((await validateRealEmail("spammer@mailinator.com")).valid).toBe(false);
    expect((await validateRealEmail("fake@yopmail.com")).valid).toBe(false);
    expect((await validateRealEmail("test@gmail.com")).valid).toBe(false);
    expect((await validateRealEmail("user@nonexistent-domain-xyz123.com")).valid).toBe(false);
    expect((await validateRealEmail("not-an-email")).valid).toBe(false);
  });

  test("accepts real domain with valid MX records", async () => {
    const res = await validateRealEmail("  Alice@RealCompany.com ");
    expect(res).toEqual({ valid: true, email: "alice@realcompany.com" });
  });
});
