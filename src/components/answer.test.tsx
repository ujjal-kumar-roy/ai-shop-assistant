import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Answer, citedIds, type Sources } from "./answer";

const sources: Sources = {
  model: "test",
  catalogSize: 32,
  policyCount: 9,
  products: [
    { id: "P001", name: "Skyline 2.5L Rain Jacket", category: "Jackets", price: 129, rating: 4.6, inStock: true, score: 14, pinned: false },
  ],
  policies: [{ id: "returns", title: "Returns and exchanges", score: 5 }],
  order: null,
};

describe("Answer", () => {
  it("turns citations inside bold text into numbered links", () => {
    const html = renderToStaticMarkup(<Answer text={"The **Skyline 2.5L Rain Jacket [P001]** fits. Returns are free [returns]."} sources={sources} messageId={7} />);
    expect(html).toContain("<strong>Skyline 2.5L Rain Jacket ");
    expect(html).toContain('href="#src-7-P001"');
    expect(html).toContain('href="#src-7-returns"');
    expect(html).not.toContain("[P001]");
  });

  it("drops IDs that weren't retrieved and hides a half-streamed one", () => {
    const html = renderToStaticMarkup(<Answer text={"Try [P999] or the [P0"} sources={sources} messageId={1} />);
    expect(html).not.toContain("P999");
    expect(html).not.toContain("[P0");
  });

  it("renders bullet lists", () => {
    const html = renderToStaticMarkup(<Answer text={"Picks:\n- one\n- two"} sources={sources} messageId={1} />);
    expect(html).toContain("<ul");
    expect((html.match(/<li>/g) ?? []).length).toBe(2);
  });
});

describe("citedIds", () => {
  it("numbers sources in order of first mention", () => {
    expect(citedIds("[returns] then [P001] and [returns] again", sources)).toEqual(["returns", "P001"]);
  });
});
