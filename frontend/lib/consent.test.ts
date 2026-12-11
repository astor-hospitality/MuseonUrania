import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("настройки аналитики", () => {
  const saved = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID = "12345678";
  });
  afterEach(() => {
    if (saved === undefined) delete process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
    else process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID = saved;
    vi.restoreAllMocks();
  });
  it("включает аналитику и карту по умолчанию", async () => {
    const { readConsent, readGoogleConsent } = await import("./consent");
    expect(readConsent()).toBe("analytics");
    expect(readGoogleConsent()).toBe("yes");
  });
  it("сохраняет ранее записанные отказы", async () => {
    localStorage.setItem("vedal.analytics.v1", "denied");
    localStorage.setItem("vedal.google.analytics.v1", "no");
    const { readConsent, readGoogleConsent } = await import("./consent");
    expect(readConsent()).toBe("necessary");
    expect(readGoogleConsent()).toBe("no");
  });
  it("сохраняет изменения и уведомляет подписчиков", async () => {
    const { answer, readConsent, subscribe } = await import("./consent");
    const notify = vi.fn();
    const unsubscribe = subscribe(notify);
    answer(false);
    expect(readConsent()).toBe("necessary");
    expect(notify).toHaveBeenCalled();
    unsubscribe();
  });
  it("возвращает unknown при недоступном хранилище", async () => {
    const { readConsent } = await import("./consent");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("storage"); });
    expect(readConsent()).toBe("unknown");
  });
});
