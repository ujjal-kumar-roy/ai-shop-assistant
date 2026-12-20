import { describe, expect, it } from "vitest";
import { findOrderContext } from "./order-lookup";

describe("findOrderContext", () => {
  it("returns nothing when no order is mentioned", () => {
    expect(findOrderContext(["Do you sell tents?"])).toBeNull();
  });

  it("asks for the email before sharing details", () => {
    expect(findOrderContext(["Where is order #1042?"])).toEqual({ orderId: "1042", lookup: "needs-email" });
  });

  it("shares details when the email matches", () => {
    const ctx = findOrderContext(["Where is order 1042?", "it's Sam.Rivera@example.com"]);
    expect(ctx?.lookup).toBe("verified");
    expect(ctx?.order?.status).toBe("Shipped");
  });

  it("refuses when the email belongs to someone else", () => {
    const ctx = findOrderContext(["track #1042 for priya.n@example.com"]);
    expect(ctx).toEqual({ orderId: "1042", lookup: "email-mismatch" });
  });

  it("reports unknown order numbers", () => {
    expect(findOrderContext(["order 9999"])?.lookup).toBe("not-found");
  });

  it("reads a bare number only when the message is about an order", () => {
    expect(findOrderContext(["when will 1057 arrive?"])?.orderId).toBe("1057");
    expect(findOrderContext(["a 1000 lumen headlamp"])).toBeNull();
  });

  it("uses the latest order number", () => {
    expect(findOrderContext(["order #1042", "sorry, I meant #1057"])?.orderId).toBe("1057");
  });
});
