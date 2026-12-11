import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let path = "/products/vedal-a-2000/";
let query = "utm_source=telegram&utm_campaign=launch&email=private%40example.com";
let yandexChoice = "analytics";
let googleChoice = "yes";
type TestWindow = Window & { ym?: { a: unknown[][] }; gtag?: unknown; dataLayer?: IArguments[] };
vi.mock("next/navigation", () => ({ usePathname: () => path, useSearchParams: () => new URLSearchParams(query) }));
vi.mock("@/lib/consent", () => ({
  readConsent: () => yandexChoice, readServerConsent: () => "unknown",
  readGoogleConsent: () => googleChoice, readServerGoogleConsent: () => "unknown",
  GOOGLE_CONSENT_KEY: "vedal.google.analytics.v1", subscribe: () => () => {},
}));

beforeEach(() => {
  path = "/products/vedal-a-2000/";
  query = "utm_source=telegram&utm_campaign=launch&email=private%40example.com";
  yandexChoice = "analytics"; googleChoice = "yes";
  localStorage.clear(); document.head.innerHTML = "";
  const w = window as unknown as TestWindow;
  delete w.ym; delete w.gtag; delete w.dataLayer;
  vi.resetModules(); vi.stubEnv("NEXT_PUBLIC_YANDEX_METRIKA_ID", "112490942");
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe("SPA analytics", () => {
  it("does not start either tag after an explicit refusal", async () => {
    yandexChoice = "necessary"; googleChoice = "no";
    localStorage.setItem("vedal.analytics.v2", "denied");
    localStorage.setItem("vedal.google.analytics.v1", "no");
    const { default: Analytics } = await import("./Analytics");
    const { default: GoogleConsent } = await import("./GoogleConsent");
    render(<><Analytics /><GoogleConsent /></>);
    expect(document.querySelector('script[src="https://mc.yandex.ru/metrika/tag.js"]')).toBeNull();
    expect(document.getElementById("vedal-google-analytics")).toBeNull();
  });
  it("sends one initial Yandex hit and one per URL change with approved UTM parameters", async () => {
    const { default: Analytics } = await import("./Analytics");
    const view = render(<Analytics />);
    const ym = (window as unknown as TestWindow).ym!;
    const hits = () => ym.a.filter((args) => args[1] === "hit");
    const init = ym.a.find((args) => args[1] === "init")!;
    expect((init[2] as { defer: boolean }).defer).toBe(true);
    expect(hits()).toHaveLength(1);
    expect(hits()[0][2]).toContain("utm_source=telegram");
    expect(hits()[0][2]).not.toContain("email");
    view.rerender(<Analytics />); expect(hits()).toHaveLength(1);
    path = "/products/"; query = ""; view.rerender(<Analytics />);
    expect(hits()).toHaveLength(2);
    expect((hits()[1][3] as { referer: string }).referer).toContain("utm_campaign=launch");
    query = "utm_source=search"; view.rerender(<Analytics />);
    expect(hits()).toHaveLength(3);
  });
  it("sends initial and SPA Google views with correct URL and no duplicate on rerender", async () => {
    const { default: GoogleConsent } = await import("./GoogleConsent");
    const view = render(<GoogleConsent />);
    const calls = (window as unknown as TestWindow).dataLayer!.map((args) => Array.from(args));
    expect(calls[0]).toEqual(["set", { send_page_view: false }]);
    const events = () => (window as unknown as TestWindow).dataLayer!.map((args) => Array.from(args)).filter((args) => args[1] === "page_view") as [string, string, { page_location: string; page_referrer: string }][];
    expect(events()).toHaveLength(1);
    expect(events()[0][2].page_location).toContain("utm_source=telegram");
    expect(events()[0][2].page_location).not.toContain("email");
    view.rerender(<GoogleConsent />); expect(events()).toHaveLength(1);
    path = "/products/"; query = ""; view.rerender(<GoogleConsent />);
    expect(events()).toHaveLength(2);
    expect(events()[1][2].page_referrer).toContain("utm_campaign=launch");
  });
});
