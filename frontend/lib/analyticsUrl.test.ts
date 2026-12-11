import { describe, expect, it } from "vitest";
import { analyticsUrl } from "./analyticsUrl";

describe("analytics URLs", () => {
  it("retains campaign parameters on public product pages but strips private parameters", () => {
    expect(analyticsUrl("/products/vedal-a-2000/?utm_source=telegram&utm_medium=post&utm_campaign=launch&email=alice%40example.com&phone=123#quote"))
      .toBe(`${location.origin}/products/vedal-a-2000/?utm_source=telegram&utm_medium=post&utm_campaign=launch`);
  });
  it("rejects unsafe and repeated campaign values and hides non-public paths", () => {
    expect(analyticsUrl("/admin/chats/?utm_source=alice%40example.com&utm_campaign=a&utm_campaign=b"))
      .toBe(`${location.origin}/other`);
  });
  it("retains Cyrillic campaign names", () => {
    expect(new URL(analyticsUrl("/?utm_campaign=выставка")).searchParams.get("utm_campaign")).toBe("выставка");
  });
});
