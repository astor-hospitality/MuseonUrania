import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Preview } from "./Preview";

describe("Preview live links", () => {
  it("only links to an internal public product or news route", () => {
    const close = vi.fn();
    const { rerender } = render(<Preview address="/products/vedal-a-2000/" live onClose={close}>A-2000</Preview>);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/products/vedal-a-2000/");
    for (const address of ["//example.test/news/demo", "https://example.test", "/news/../admin", "/news/%2f"]) {
      rerender(<Preview address={address} live onClose={close}>A-2000</Preview>);
      expect(screen.queryByRole("link")).toBeNull();
    }
  });
});
