import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CookieNotice from "./CookieNotice";

describe("информационная плашка cookie", () => {
  beforeEach(() => localStorage.clear());

  it("показывает информацию и единственную кнопку", () => {
    render(<CookieNotice />);
    expect(screen.getByText(/Яндекс Метрику и Google Analytics/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Подробнее" })).toHaveAttribute("href", "/legal/privacy");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Хорошо" })).toBeInTheDocument();
  });

  it("закрывается и не меняет сохранённые настройки аналитики", async () => {
    localStorage.setItem("vedal.analytics.v1", "denied");
    localStorage.setItem("vedal.google.analytics.v1", "no");
    const user = userEvent.setup();
    const { unmount } = render(<CookieNotice />);
    await user.click(screen.getByRole("button", { name: "Хорошо" }));
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(localStorage.getItem("vedal.analytics.v1")).toBe("denied");
    expect(localStorage.getItem("vedal.google.analytics.v1")).toBe("no");
    unmount();
    render(<CookieNotice />);
    expect(screen.queryByRole("complementary")).toBeNull();
  });
});
