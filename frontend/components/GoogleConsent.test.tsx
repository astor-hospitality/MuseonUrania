import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import GoogleConsent from "./GoogleConsent";

vi.mock("next/navigation", () => ({
  usePathname: () => "/products/",
  useSearchParams: () => new URLSearchParams(),
}));

const selector = 'script[src^="https://www.googletagmanager.com/gtag/js"]';
beforeEach(() => { localStorage.clear(); document.querySelectorAll(selector).forEach((el) => el.remove()); });
afterEach(() => { cleanup(); document.querySelectorAll(selector).forEach((el) => el.remove()); });

describe("Google analytics", () => {
  it("loads by default", () => {
    render(<GoogleConsent />);
    expect(document.querySelector(selector)).not.toBeNull();
  });
  it("respects a previously stored refusal", () => {
    localStorage.setItem("vedal.google.analytics.v1", "no");
    render(<GoogleConsent />);
    expect(document.querySelector(selector)).toBeNull();
  });
});
