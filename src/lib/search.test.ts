import { describe, expect, it } from "vitest";
import { parseBudget, search, tokenize } from "./search";

describe("tokenize", () => {
  it("lowercases, drops stopwords and plurals", () => {
    expect(tokenize("Do you have Waterproof Boots?")).toEqual(["waterproof", "boot"]);
  });
});

describe("parseBudget", () => {
  it("reads common ways of saying a price limit", () => {
    expect(parseBudget("a jacket under $150")).toBe(150);
    expect(parseBudget("something below 100 dollars")).toBe(100);
    expect(parseBudget("$60 or less please")).toBe(60);
    expect(parseBudget("a warm jacket")).toBeUndefined();
  });
});

describe("search", () => {
  it("finds rain jackets within the budget and nothing above it", () => {
    const r = search("I need a waterproof rain jacket under $150 for hiking");
    const ids = r.products.map((h) => h.item.id);
    expect(ids[0]).toBe("P001");
    expect(r.products.every((h) => h.item.price <= 150)).toBe(true);
    expect(ids).not.toContain("P002");
  });

  it("matches synonyms through product tags", () => {
    const ids = search("raincoat for my kid").products.map((h) => h.item.id);
    expect(ids[0]).toBe("P006");
  });

  it("finds the return policy", () => {
    expect(search("Can I return used gear?").policies[0].item.id).toBe("returns");
  });

  it("finds footwear sizing for a fit question", () => {
    const r = search("Do Scree trail runners run small?");
    expect(r.policies.map((h) => h.item.id)).toContain("sizing-footwear");
    expect(r.products.map((h) => h.item.id)).toContain("P021");
  });

  it("keeps products from the last answer for follow-up questions", () => {
    const r = search("which is cheaper?", { pinnedIds: ["P007", "P008"] });
    const pinned = r.products.filter((h) => h.pinned).map((h) => h.item.id);
    expect(pinned.sort()).toEqual(["P007", "P008"]);
  });

  it("uses the previous question for short follow-ups", () => {
    const r = search("and for two people?", { previousQuestion: "I want an ultralight backpacking tent" });
    expect(r.products.map((h) => h.item.id)).toContain("P008");
  });
});
